/**
 * 玻璃主題的光感底，只在列表頁、只在玻璃主題顯示。
 * 固定在畫面上而不是跟著內容捲：列表會無限捲動，光暈若依整頁高度鋪開會被拉得很淡，
 * 捲下去後 Header、篩選列後面就沒有顏色可以透。固定層捲動時也不需要重畫。
 */
export function GlassGround() {
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 -z-10 hidden bg-(image:--th-glass-ground) glass:block'
    />
  );
}
