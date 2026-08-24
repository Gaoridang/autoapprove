export function pointInRoot(
  root: HTMLElement | null,
  node: HTMLElement | null,
): { x: number; y: number } {
  if (!root || !node) {
    return { x: 36, y: 72 };
  }

  const nodeBox = node.getBoundingClientRect();
  const rootBox = root.getBoundingClientRect();
  return {
    x: nodeBox.left - rootBox.left + Math.min(22, nodeBox.width * 0.18),
    y: nodeBox.top - rootBox.top + nodeBox.height / 2 - 3,
  };
}
