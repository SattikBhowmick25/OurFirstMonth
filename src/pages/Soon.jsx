import PageTransition from '../components/PageTransition.jsx';

export default function Soon({ title }) {
  return (
    <PageTransition>
      <div className="max-w-xl mx-auto mt-10 relative">
        <div className="scrapbook-mat rounded-[2rem] p-3 sm:p-4 rotate-[0.5deg]">
          <div className="paper stitched-creme rounded-3xl border border-violet text-center p-10 relative -rotate-[0.5deg]">
            <span className="tape-creme -top-3.5 left-1/2 -ml-11" aria-hidden="true" />
            <span className="inline-block postage-stamp px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-crimson font-medium mb-4">
              Coming Soon
            </span>
            <h1 className="font-display text-4xl sm:text-5xl text-maroon">
              {title}
            </h1>
            <div className="stitched-divider w-24 mx-auto my-5" />
            <p className="font-hand text-2xl text-crimson">
              This chapter is still being written.
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
