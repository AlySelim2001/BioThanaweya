export interface BioTermEntry {
  id: string;
  ar: string;
  en: string;
  chapter: string;
  examNoteAr: string;
  examNoteEn: string;
}

export interface CrossChapterLink {
  id: string;
  chapters: string;
  titleAr: string;
  titleEn: string;
  synthesisAr: string;
  synthesisEn: string;
}

export const BIOLOGY_TERMS: BioTermEntry[] = [
  {
    id: 'sarcomere',
    ar: 'القطعة العضلية',
    en: 'Sarcomere',
    chapter: 'Unit 1 • Ch.1',
    examNoteAr: 'المسافة بين خطي Z المتتاليين؛ أصغر وحدة انقباض عضلي.',
    examNoteEn: 'Distance between two consecutive Z-lines; smallest functional contractile unit.',
  },
  {
    id: 'ach',
    ar: 'الأستيل كولين',
    en: 'Acetylcholine (ACh)',
    chapter: 'Unit 1 • Ch.1',
    examNoteAr: 'ناقل عصبي يتحرر بدخول أيونات Ca2+ ويحطمه إنزيم الكولين إستريز.',
    examNoteEn: 'Neurotransmitter released via Ca2+ influx; broken down by cholinesterase.',
  },
  {
    id: 'auxins',
    ar: 'الأوكسينات',
    en: 'Auxins (IAA)',
    chapter: 'Unit 1 • Ch.2',
    examNoteAr: 'هرمونات نباتية تُفرز من القمم النامية وتتأثر بالضوء والجاذبية.',
    examNoteEn: 'Plant hormones secreted by apical meristems governing tropisms.',
  },
  {
    id: 'corpus_luteum',
    ar: 'الجسم الأصفر',
    en: 'Corpus Luteum',
    chapter: 'Unit 1 • Ch.3',
    examNoteAr: 'يفرز البروجستيرون حتى الشهر الثالث ثم تحل المشيمة محله.',
    examNoteEn: 'Secretes progesterone until month 3 of pregnancy before the placenta takes over.',
  },
  {
    id: 'interferons',
    ar: 'الإنترفيرونات',
    en: 'Interferons',
    chapter: 'Unit 1 • Ch.4',
    examNoteAr: 'بروتينات تفرزها الخلايا المصابة بالفيروس لتحفيز الخلايا السليمة المجاورة.',
    examNoteEn: 'Proteins secreted by virus-infected cells to protect neighboring healthy cells.',
  },
  {
    id: 'ligase',
    ar: 'إنزيم الربط',
    en: 'DNA Ligase',
    chapter: 'Unit 2 • Ch.1',
    examNoteAr: 'يربط قطع أوكازاكي في الشريط المتأخر ويصلح عيوب DNA.',
    examNoteEn: 'Joins Okazaki fragments on the lagging strand and seals DNA repair nicks.',
  },
  {
    id: 'pcr',
    ar: 'تفاعل البوليميريز المتسلسل',
    en: 'Polymerase Chain Reaction (PCR)',
    chapter: 'Unit 2 • Ch.2',
    examNoteAr: 'يستخدم إنزيم Taq Polymerase لمضاعفة قطع DNA في دقائق.',
    examNoteEn: 'Uses heat-stable Taq polymerase to amplify DNA fragments exponentially.',
  },
  {
    id: 'nephron',
    ar: 'الوحدة الكلوية (النفرون)',
    en: 'Nephron',
    chapter: 'Unit 1 • Ch.2',
    examNoteAr: 'يتأثر بهرمون ADH لإعادة امتصاص الماء والألدوستيرون لتنظيم Na+/K+.',
    examNoteEn: 'Regulated by ADH (water reabsorption) and Aldosterone (Na+/K+ balance).',
  },
];

export const CROSS_CHAPTER_LINKS: CrossChapterLink[] = [
  {
    id: 'hormones_immunity',
    chapters: 'Ch.2 ↔ Ch.4',
    titleAr: 'التنسيق الهرموني والمناعة',
    titleEn: 'Hormonal Coordination ↔ Immunity',
    synthesisAr: 'الغدة التيموسية تفرز هرمون التيموسين لنضج الخلايا التائية (T)، كما يثبط الكورتيزول الاستجابة الالتهابية المفرطة.',
    synthesisEn: 'Thymosin from the thymus gland drives T-cell maturation; cortisol dampens excessive inflammation.',
  },
  {
    id: 'support_molecular',
    chapters: 'Ch.1 ↔ Unit 2',
    titleAr: 'الدعامة والحركة والبيولوجيا الجزيئية',
    titleEn: 'Support & Movement ↔ Molecular Biology',
    synthesisAr: 'بروتينات الأكتين والميوسين مثال رئيسي للبروتينات التركيبية المشفرة على DNA وتُرجم عبر mRNA.',
    synthesisEn: 'Actin and myosin are structural proteins encoded on DNA and translated via mRNA on ribosomes.',
  },
  {
    id: 'reproduction_hormones',
    chapters: 'Ch.2 ↔ Ch.3',
    titleAr: 'التناسل والهرمونات النخامية',
    titleEn: 'Reproduction ↔ Pituitary Hormones',
    synthesisAr: 'يرتبط FSH وLH بتنظيم دورة الطمث، بينما ينظم الأوكسيتوسين الولادة وإدرار الحليب.',
    synthesisEn: 'Pituitary FSH/LH orchestrate the ovarian cycle while oxytocin regulates labor and milk ejection.',
  },
];

export function searchBiologyTerms(query: string): BioTermEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return BIOLOGY_TERMS;
  return BIOLOGY_TERMS.filter(
    (item) =>
      item.ar.toLowerCase().includes(q) ||
      item.en.toLowerCase().includes(q) ||
      item.examNoteAr.toLowerCase().includes(q) ||
      item.examNoteEn.toLowerCase().includes(q)
  );
}
