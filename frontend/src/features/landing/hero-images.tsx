/**
 * The hero's foreground prints. The wide study photograph is the page
 * background (rendered in the hero section itself); these two sit on top
 * of the headline with a paper frame and a deep shadow so they read as
 * physical prints standing in front of the type. The unveil lives on the
 * wrapper and the float on the figure: one animation per element.
 */
export function HeroPhotos() {
  return (
    <div className="relative z-20 flex flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-ml-6 lg:justify-center xl:-ml-14">
      {/* Accent print: floats gently, tucked over the headline's tail */}
      <div className="unveil unveil-2 self-start lg:self-center lg:w-[78%]">
        <figure className="float-soft overflow-hidden rounded-card border-4 border-[#faf8f3] shadow-[0_36px_70px_-34px_rgba(0,0,0,0.85)]">
          <img
            src="/hero2.webp"
            alt=""
            aria-hidden
            width={347}
            height={262}
            className="block aspect-[347/262] w-full object-cover"
          />
        </figure>
      </div>

      {/* Wide print below it */}
      <div className="unveil unveil-1">
        <figure className="overflow-hidden rounded-card border-4 border-[#faf8f3] shadow-[0_36px_70px_-34px_rgba(0,0,0,0.85)]">
          <img
            src="/hero3.webp"
            alt="Inside the Elysian learning experience"
            width={800}
            height={225}
            className="block aspect-[800/225] w-full object-cover"
            loading="lazy"
          />
        </figure>
      </div>
    </div>
  );
}
