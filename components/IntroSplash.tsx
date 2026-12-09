/**
 * Opening animation: the Altrion mark builds itself, then fades to reveal the page.
 * Plays once per visit (browser tab session). The inline script runs before the first paint:
 * on later pages of the same visit it hides the intro straight away, so it never flashes.
 */
const SCRIPT =
  "try{var h=document.documentElement;if(sessionStorage.getItem('altrion-intro')){h.classList.add('no-intro')}else{sessionStorage.setItem('altrion-intro','1');h.classList.add('intro-play')}}catch(e){document.documentElement.classList.add('no-intro')}";

const CSS = '.intro{position:fixed;inset:0;z-index:200;display:grid;place-items:center;pointer-events:none;\n  background:radial-gradient(700px 500px at 50% 45%,rgba(37,99,235,.28),transparent 70%),#0B1020;animation:intro-out .35s ease-in 1.25s forwards}\n.intro::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(147,197,253,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(147,197,253,.05) 1px,transparent 1px);background-size:56px 56px;\n  -webkit-mask-image:radial-gradient(ellipse 50% 45% at 50% 47%,#000 10%,transparent 75%);mask-image:radial-gradient(ellipse 50% 45% at 50% 47%,#000 10%,transparent 75%);opacity:0;animation:intro-fade .4s ease-out forwards}\n.no-intro .intro{display:none}\n.intro-lock{position:relative;display:grid;justify-items:center;gap:22px}\n.intro-mark{width:clamp(96px,12vw,150px);height:auto;filter:drop-shadow(0 0 30px rgba(59,130,246,.65))}\n.intro-l{fill:#93C5FD;transform:translate(-40px,30px);opacity:0;animation:intro-in .38s cubic-bezier(.2,1,.3,1) .05s forwards}\n.intro-r{fill:#2563EB;transform:translate(40px,30px);opacity:0;animation:intro-in .38s cubic-bezier(.2,1,.3,1) .13s forwards}\n.intro-d{fill:#fff;transform-origin:50px 70px;transform:scale(0);animation:intro-pop .3s cubic-bezier(.2,1.8,.4,1) .42s forwards}\n.intro-wm{font:700 clamp(30px,4vw,44px) var(--font-display),sans-serif;letter-spacing:.32em;margin-right:-.32em;color:#fff;opacity:0;animation:intro-word .4s ease-out .5s forwards}\n.intro-tag{margin-top:-8px;font-size:16px;color:#93C5FD;letter-spacing:.04em;opacity:0;animation:intro-fade .35s ease-out .7s forwards}\n.intro-bar{width:180px;height:3px;border-radius:3px;background:rgba(147,197,253,.15);overflow:hidden;opacity:0;animation:intro-fade .2s .7s forwards}\n.intro-bar i{display:block;height:100%;width:40%;background:linear-gradient(90deg,transparent,#60A5FA,transparent);animation:intro-run .6s ease-in-out .7s infinite}\n@keyframes intro-in{to{transform:none;opacity:1}}\n@keyframes intro-pop{to{transform:scale(1)}}\n@keyframes intro-word{from{opacity:0;letter-spacing:.6em}to{opacity:1;letter-spacing:.32em}}\n@keyframes intro-fade{to{opacity:1}}\n@keyframes intro-run{from{transform:translateX(-100%)}to{transform:translateX(260%)}}\n@keyframes intro-out{to{opacity:0;transform:scale(1.04);visibility:hidden}}\n:root[data-theme=light] .intro{background:radial-gradient(700px 500px at 50% 45%,rgba(37,99,235,.14),transparent 70%),#F5F8FF}\n:root[data-theme=light] .intro-wm{color:#0B1020}\n:root[data-theme=light] .intro-tag{color:#1D4ED8}\n:root[data-theme=light] .intro-l{fill:#3B82F6}:root[data-theme=light] .intro-r{fill:#1E3A8A}:root[data-theme=light] .intro-d{fill:#0B1020}\n@media (prefers-reduced-motion:reduce){.intro,.intro *,.intro::before{animation-duration:.01s!important;animation-delay:0s!important}.intro{animation:intro-out .3s ease-in .4s forwards!important}}';

export default function IntroSplash({ name }: { name: string }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="intro" aria-hidden="true">
        <div className="intro-lock">
          <svg className="intro-mark" viewBox="0 0 100 100">
            <polygon className="intro-l" points="6,92 40,8 50,8 50,38 28,92" />
            <polygon className="intro-r" points="50,8 60,8 94,92 72,92 50,38" />
            <polygon className="intro-d" points="50,60 58,70 50,80 42,70" />
          </svg>
          <div className="intro-wm">ALTRION</div>
          <div className="intro-tag">{name ? `Welcome back, ${name}` : 'Student Portal'}</div>
          <div className="intro-bar"><i /></div>
        </div>
      </div>
    </>
  );
}
