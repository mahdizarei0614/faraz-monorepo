export type ElementSnapshot = {
  source: HTMLElement;
  element: HTMLDivElement;
  inlineSize: number;
  blockSize: number;
};

export function snapshotElement(
  source: HTMLElement,
  className: string,
): ElementSnapshot | undefined {
  const rect = source.getBoundingClientRect();
  let opacity = 1;
  for (
    let parent: HTMLElement | null = source;
    parent;
    parent = parent.parentElement
  )
    opacity *= Number(getComputedStyle(parent).opacity);
  if (opacity < 0.01) return;
  const clone = source.cloneNode(true) as HTMLElement;
  const originals = [source, ...source.querySelectorAll<HTMLElement>('*')];
  const duplicates = [clone, ...clone.querySelectorAll<HTMLElement>('*')];
  // Freeze typography, direction and image crop before the source is replaced.
  originals.forEach((element, index) => {
    const copy = duplicates[index];
    if (!copy) return;
    const computed = getComputedStyle(element);
    for (const property of computed)
      copy.style.setProperty(property, computed.getPropertyValue(property));
    copy.removeAttribute('id');
    copy.removeAttribute('name');
    copy.removeAttribute('form');
    copy.removeAttribute('autofocus');
    copy.removeAttribute('data-webgl-anchor');
    copy.style.animation = 'none';
    copy.style.transition = 'none';
    copy.style.pointerEvents = 'none';
  });
  const inlineSize = source.offsetWidth || rect.width;
  const blockSize = source.offsetHeight || rect.height;
  Object.assign(clone.style, {
    position: 'relative',
    inset: 'auto',
    margin: '0',
    inlineSize: '100%',
    blockSize: '100%',
    minInlineSize: '0',
    maxInlineSize: 'none',
    minBlockSize: '0',
    maxBlockSize: 'none',
    boxSizing: 'border-box',
    transform: 'none',
    opacity: '1',
  });
  const element = document.createElement('div');
  element.className = className;
  element.style.inlineSize = `${inlineSize}px`;
  element.style.blockSize = `${blockSize}px`;
  element.style.opacity = String(opacity);
  element.append(clone);
  return { source, element, inlineSize, blockSize };
}
