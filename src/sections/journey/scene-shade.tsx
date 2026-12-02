/* Night over the top of a horizon scene, where the text sits, and along its bottom edge. */
export function SceneShade() {
  return (
    <>
      <div className="absolute inset-0 bg-linear-to-b from-night from-2% to-transparent to-46%" />
      <div className="absolute inset-0 bg-linear-to-t from-night to-transparent to-14%" />
    </>
  );
}
