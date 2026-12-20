export default function PageFooter() {
  return (
    <footer className='mx-auto max-w-300 px-5 pt-6 pb-[calc(2.5rem+env(safe-area-inset-bottom))] text-center md:px-12 md:pt-10 md:pb-[calc(4rem+env(safe-area-inset-bottom))]'>
      <div className='mb-7 h-px bg-line/80' />
      <p className='font-mincho text-[12px] tracking-[.3em] text-ink-2 glass:font-sans glass:tracking-widest'>
        義忍同好製作委員會
      </p>
      <p className='mt-2.5 font-sans text-[11px] tracking-[.1em] text-balance text-ink-3'>
        非官方粉絲創作網站，作品版權屬集英社／吾峠呼世晴所有
      </p>
    </footer>
  );
}
