// Toppers and product add-ons belong to a larger order, so they are not counted in Stock.
export function isExcludedFromStock(productName: string): boolean {
  return /topper/i.test(productName) || /add[\s-]?on/i.test(productName);
}
