const hexColorPattern = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i;

function toChannel(hexPair: string): number {
  return Number.parseInt(hexPair, 16) / 255;
}

export function parseHexColor(hexColor: string): [red: number, green: number, blue: number] {
  const match = hexColorPattern.exec(hexColor);
  if (match === null) {
    throw new Error(`"${hexColor}" is not a six-digit hex colour.`);
  }
  const [, red = '', green = '', blue = ''] = match;
  return [toChannel(red), toChannel(green), toChannel(blue)];
}
