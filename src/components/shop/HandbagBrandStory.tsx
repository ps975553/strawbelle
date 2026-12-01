const chapters = [
  {
    title: 'Timeless Utility Tote',
    description: 'A modern design rooted in everyday practicality.',
    image: 'strawbelle-story-1.png',
    alt: 'A burgundy tote with black handles and a white bow.',
    position: 'center',
  },
  {
    title: 'Versatile by Nature',
    description: 'Adapts effortlessly across your routine.',
    image: 'strawbelle-story-2.png',
    alt: 'A woman seated beside a patterned shoulder bag at a cafe table.',
    position: 'center',
  },
  {
    title: 'Carry More, With Ease',
    description: 'Generous space with a balanced structure.',
    image: 'strawbelle-story-3.png',
    alt: 'A woman in a black dress sitting beside a patterned handbag on stone steps.',
    position: 'center',
  },
  {
    title: 'Crafted by Strawbelle',
    description: 'Thoughtful details, made for everyday style.',
    image: 'sb-1787916914783-158-3p09gd-gallery0-1ebb9ed1c619.jpg',
    alt: 'A cream handbag with rounded tan handles and gold-tone hardware in sunlight.',
    position: 'center 55%',
  },
];

export function HandbagBrandStory() {
  return (
    <section aria-label="Strawbelle handbag story" className="mt-12 space-y-9 border-t border-neutral-300 pt-8 md:space-y-6">
      {chapters.map((chapter, index) => (
        <div key={chapter.title} className="grid items-center gap-4 md:grid-cols-2 md:gap-8 lg:gap-12">
          <img
            src={'./catalog/images/' + chapter.image}
            alt={chapter.alt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: chapter.position }}
            className={'aspect-[5/4] w-full rounded-xl object-cover ' + (index % 2 ? 'md:col-start-2 md:row-start-1' : 'md:col-start-1 md:row-start-1')}
          />
          <div className="md:row-start-1">
            <h2 className="font-serif text-xl font-bold text-[#1D1D1D] sm:text-2xl">{chapter.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 sm:text-base">{chapter.description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
