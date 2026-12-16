import ts from 'typescript';

function propertyName(name) {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  throw new Error('Article registry contains an unsupported property name.');
}

function literalValue(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;

  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const value = literalValue(node.operand);
    if (typeof value === 'number') return -value;
  }

  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literalValue);
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(
      node.properties.map((property) => {
        if (!ts.isPropertyAssignment(property)) {
          throw new Error('Article registry contains a non-literal property; change detection stopped safely.');
        }
        return [propertyName(property.name), literalValue(property.initializer)];
      }),
    );
  }
  throw new Error('Article registry contains a non-literal value; change detection stopped safely.');
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function parseArticleRegistry(sourceText) {
  const source = ts.createSourceFile('learn-articles.ts', sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  let registry;

  function visit(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === 'articles') {
      registry = node.initializer;
    }
    ts.forEachChild(node, visit);
  }
  visit(source);

  if (!registry || !ts.isObjectLiteralExpression(registry)) {
    throw new Error('Could not find the static Learn article registry; no submissions will be made.');
  }

  const articles = new Map();
  for (const property of registry.properties) {
    if (!ts.isPropertyAssignment(property) || !ts.isObjectLiteralExpression(property.initializer)) {
      throw new Error('Learn article registry entries must be object literals; no submissions will be made.');
    }
    const key = propertyName(property.name);
    const article = literalValue(property.initializer);
    if (article.slug !== key || typeof article.updatedAt !== 'string' || typeof article.publishedAt !== 'string') {
      throw new Error(`Learn article "${key}" lacks reliable slug/publication metadata.`);
    }
    articles.set(key, article);
  }
  return articles;
}

function articleHash(article) {
  const { updatedAt: _updatedAt, ...content } = article;
  return stableStringify(content);
}

export function compareArticleRegistries(previousArticles, currentArticles) {
  const added = [];
  const changed = [];
  const removed = [];

  for (const [slug, article] of currentArticles) {
    const previous = previousArticles.get(slug);
    if (!previous) added.push(slug);
    else if (articleHash(previous) !== articleHash(article)) changed.push(slug);
  }
  for (const slug of previousArticles.keys()) {
    if (!currentArticles.has(slug)) removed.push(slug);
  }

  return { added, changed, removed };
}
