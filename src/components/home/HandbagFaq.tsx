import { useState } from 'react';

const faqs = [
  {
    question: 'What types of handbags can I find at Strawbelle?',
    answer: 'Strawbelle offers a versatile collection of handbags for women, including tote bags, shoulder bags, sling bags, satchel bags, crossbody bags, clutches, laptop bags, backpacks, and hobo bags to suit different styles and occasions.',
  },
  {
    question: 'How do I choose the best handbag for women?',
    answer: 'Choose a handbag based on your lifestyle, storage needs, and personal style. Consider tote bags for extra space, crossbody bags for hands-free convenience, and clutches for parties and special occasions.',
  },
  {
    question: 'Which handbags are best for everyday use?',
    answer: 'Tote bags, shoulder bags, sling bags, and crossbody bags are great for everyday use. They offer versatile styling options for work, shopping, casual outings, and daily errands.',
  },
  {
    question: 'Which handbags are suitable for office wear?',
    answer: 'Laptop bags, tote bags, and satchel bags are stylish and practical choices for office wear. They help you carry your work essentials while complementing formal and smart-casual outfits.',
  },
  {
    question: 'How can I style handbags for different occasions?',
    answer: 'Pair tote bags and satchels with office wear, sling bags and crossbody bags with casual outfits, and clutches with festive looks or evening dresses. Shoulder bags and hobo bags work well for everyday styling.',
  },
  {
    question: 'How do I take care of my handbag and keep it looking new?',
    answer: "To keep your handbag looking its best, wipe it gently with a soft, dry cloth and avoid harsh chemicals, excessive moisture, and direct sunlight. Store it in a dust bag in a cool, dry place, fill it lightly to maintain its shape, and avoid overloading it. Always follow the care instructions recommended for your bag's material.",
  },
  {
    question: 'What features should I look for when buying a handbag online?',
    answer: 'Before buying a handbag for women online, check its dimensions, material, closure type, compartments, strap options, and product images. Consider whether it can accommodate your daily essentials and review the product description and care instructions to make an informed choice.',
  },
];

export function HandbagFaq() {
  const [expanded, setExpanded] = useState(false);
  const entries = faqs.map(({ question, answer }, index) => (
    <div key={question} className="mt-5">
      <h3 className="text-base font-semibold text-[#1D1D1D]">{index + 1}. {question}</h3>
      <p className="mt-1 max-w-[85ch] text-base leading-relaxed text-neutral-700">{answer}</p>
    </div>
  ));

  return (
    <section aria-labelledby="handbag-faq-heading" className="border-t border-neutral-200 bg-white py-7 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="handbag-faq-heading" className="font-serif text-2xl font-bold tracking-tight text-[#1D1D1D] sm:text-3xl">
          FAQs About Handbags for Women
        </h2>
        {entries.slice(0, 2)}
        <div id="handbag-faq-more" hidden={!expanded}>{entries.slice(2)}</div>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="handbag-faq-more"
          onClick={() => setExpanded(previous => !previous)}
          className="mt-3 min-h-11 rounded-sm text-sm font-semibold text-[#1D1D1D] underline decoration-[#C6A56B] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#85652E]"
        >
          {expanded ? 'Read Less' : 'Read More'}
        </button>
      </div>
    </section>
  );
}
