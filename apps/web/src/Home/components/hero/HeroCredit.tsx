import { CONTACT_MAILTO } from '../../heroShared';

/**
 * 照片是自己拍的周邊，但上面的角色圖仍是官方繪製。只寫版權表記會讓人誤以為這是官方網站，
 * 所以要明講本站非官方、照片來源與角色版權歸屬，並留下侵權撤除的管道。
 * 位置與字色由各主題的 Hero CSS 透過 className 決定。
 */
export default function HeroCredit({ className }: { className: string }) {
  return (
    <p className={className}>
      本站為非官方粉絲網站，圖片為站長自行拍攝的收藏周邊
      <br />
      角色版權 ©吾峠呼世晴／集英社・アニプレックス・ufotable
      <br />
      如有侵權疑慮，請
      <a href={CONTACT_MAILTO}>來信告知</a>
      ，將立即移除
    </p>
  );
}
