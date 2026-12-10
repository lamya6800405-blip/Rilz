export type ThreadDirection = 'ltr' | 'rtl';

export interface ScrollProgressInput {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface RoundedPerimeterInput {
  width: number;
  height: number;
  borderRadius: number;
  inset?: number;
  direction?: ThreadDirection;
}

export interface RoundedPerimeterResult {
  valid: boolean;
  viewBoxWidth: number;
  viewBoxHeight: number;
  rectWidth: number;
  rectHeight: number;
  radius: number;
  totalLength: number;
  pathD: string;
}

export interface ThreadDashState {
  dashArray: string;
  dashOffset: number;
  visible: boolean;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeDocumentScrollProgress({
  scrollTop,
  scrollHeight,
  clientHeight,
}: ScrollProgressInput): number {
  if (
    !Number.isFinite(scrollTop) ||
    !Number.isFinite(scrollHeight) ||
    !Number.isFinite(clientHeight)
  ) {
    return 0;
  }
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  if (maxScroll <= 0) return 0;
  return clampNumber(scrollTop / maxScroll, 0, 1);
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

export function buildRoundedPerimeterPath({
  width,
  height,
  borderRadius,
  inset = 0.5,
  direction = 'ltr',
}: RoundedPerimeterInput): RoundedPerimeterResult {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 4 ||
    height <= 4
  ) {
    return {
      valid: false,
      viewBoxWidth: 0,
      viewBoxHeight: 0,
      rectWidth: 0,
      rectHeight: 0,
      radius: 0,
      totalLength: 0,
      pathD: '',
    };
  }

  const safeInset = clampNumber(inset, 0, Math.min(width, height) / 4);
  const x0 = safeInset;
  const y0 = safeInset;
  const rectWidth = Math.max(1, width - safeInset * 2);
  const rectHeight = Math.max(1, height - safeInset * 2);
  const x1 = x0 + rectWidth;
  const y1 = y0 + rectHeight;

  const rawOuterRadius = Number.isFinite(borderRadius)
    ? Math.max(0, borderRadius)
    : 0;
  const maxPossibleOuter = Math.min(width, height) / 2;
  const outerRadius = Math.min(rawOuterRadius, maxPossibleOuter);
  const r = clampNumber(
    outerRadius - safeInset,
    0,
    Math.min(rectWidth, rectHeight) / 2
  );

  const straightW = Math.max(0, rectWidth - r * 2);
  const straightH = Math.max(0, rectHeight - r * 2);
  const totalLength = 2 * straightW + 2 * straightH + 2 * Math.PI * r;

  const cx = x0 + rectWidth / 2;
  const hasVertEdge = straightH > 0.05;

  let pathD: string;
  if (direction === 'rtl') {
    const parts: string[] = [
      `M ${fmt(cx)} ${fmt(y0)}`,
      `L ${fmt(x0 + r)} ${fmt(y0)}`,
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 0 ${fmt(x0)} ${fmt(y0 + r)}`] : []),
      ...(hasVertEdge ? [`L ${fmt(x0)} ${fmt(y1 - r)}`] : []),
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 0 ${fmt(x0 + r)} ${fmt(y1)}`] : []),
      `L ${fmt(x1 - r)} ${fmt(y1)}`,
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 0 ${fmt(x1)} ${fmt(y1 - r)}`] : []),
      ...(hasVertEdge ? [`L ${fmt(x1)} ${fmt(y0 + r)}`] : []),
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 0 ${fmt(x1 - r)} ${fmt(y0)}`] : []),
      `L ${fmt(cx)} ${fmt(y0)}`,
    ];
    pathD = parts.join(' ');
  } else {
    const parts: string[] = [
      `M ${fmt(cx)} ${fmt(y0)}`,
      `L ${fmt(x1 - r)} ${fmt(y0)}`,
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x1)} ${fmt(y0 + r)}`] : []),
      ...(hasVertEdge ? [`L ${fmt(x1)} ${fmt(y1 - r)}`] : []),
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x1 - r)} ${fmt(y1)}`] : []),
      `L ${fmt(x0 + r)} ${fmt(y1)}`,
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x0)} ${fmt(y1 - r)}`] : []),
      ...(hasVertEdge ? [`L ${fmt(x0)} ${fmt(y0 + r)}`] : []),
      ...(r > 0 ? [`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x0 + r)} ${fmt(y0)}`] : []),
      `L ${fmt(cx)} ${fmt(y0)}`,
    ];
    pathD = parts.join(' ');
  }

  return {
    valid: true,
    viewBoxWidth: width,
    viewBoxHeight: height,
    rectWidth,
    rectHeight,
    radius: r,
    totalLength,
    pathD,
  };
}

export function computeThreadDashState(
  progress: number,
  totalLength: number
): ThreadDashState {
  if (!Number.isFinite(totalLength) || totalLength <= 0) {
    return {
      dashArray: '0 0',
      dashOffset: 0,
      visible: false,
    };
  }

  const clamped = clampNumber(progress, 0, 1);
  const visible = clamped > 0.002;
  const dashOffset = totalLength * (1 - clamped);
  const lenToken = totalLength.toFixed(2);

  return {
    dashArray: `${lenToken} ${lenToken}`,
    dashOffset: Number(dashOffset.toFixed(2)),
    visible,
  };
}
