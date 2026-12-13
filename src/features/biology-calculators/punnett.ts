export interface PunnettCell {
  gameteTop: string;
  gameteSide: string;
  genotype: string;
  phenotype: string;
  isLethal: boolean;
}

export interface PunnettOptions {
  isIncompleteDominance?: boolean;
  isDominantLethal?: boolean;
  isRecessiveLethal?: boolean;
}

export interface PunnettResult extends Array<PunnettCell[]> {
  parent1Genotype: string;
  parent2Genotype: string;
  gametesParent1: string[];
  gametesParent2: string[];
  matrix: PunnettCell[][];
  genotypeFrequencies: Record<string, number>;
  phenotypeFrequencies: Record<string, number>;
  ratioSummary: string;
  explanationsAr: string[];
  ministryExamTrapNote: string;
  crossType: string;
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value);
}

export function normalizeGenotype(value: unknown): string {
  return toText(value).replace(/\s+/g, '');
}

export function validateGenotype(value: unknown): {
  valid: boolean;
  normalized: string;
  errors: string[];
} {
  const normalized = normalizeGenotype(value);
  const errors: string[] = [];

  if (normalized.length === 0) errors.push('Genotype must not be empty.');
  if (normalized.length % 2 !== 0) errors.push('Genotype length must be even.');
  if (!/^[A-Za-z]+$/.test(normalized)) errors.push('Genotype must contain letters only.');

  return {
    valid: errors.length === 0,
    normalized,
    errors,
  };
}

export function assertValidGenotype(value: unknown): string {
  const result = validateGenotype(value);
  if (!result.valid) throw new Error(result.errors.join(' '));
  return result.normalized;
}

export function generateGametes(genotype: unknown): string[] {
  const normalized = assertValidGenotype(genotype);
  const genes: string[] = [];
  for (let i = 0; i < normalized.length; i += 2) {
    genes.push(normalized.slice(i, i + 2));
  }

  let gametes: string[] = [''];
  for (const gene of genes) {
    const first = gene[0];
    const second = gene[1];
    gametes = gametes.flatMap((prefix) => [`${prefix}${first}`, `${prefix}${second}`]);
  }
  return gametes;
}

function isUppercaseLetter(char: string): boolean {
  return /^[A-Z]$/.test(char);
}

function sortAlleles(a: string, b: string): number {
  const upperA = isUppercaseLetter(a);
  const upperB = isUppercaseLetter(b);
  if (upperA !== upperB) return upperA ? -1 : 1;
  return a.localeCompare(b);
}

function combineGametes(gameteTop: string, gameteSide: string): string {
  let genotype = '';
  for (let i = 0; i < gameteTop.length; i += 1) {
    const pair = [gameteTop[i], gameteSide[i]].sort(sortAlleles);
    genotype += pair.join('');
  }
  return genotype;
}

function hasDominantAllele(pair: string): boolean {
  return pair.split('').some((char) => isUppercaseLetter(char));
}

function monohybridPhenotype(
  genotype: string,
  options: PunnettOptions
): { phenotype: string; isLethal: boolean } {
  if (options.isDominantLethal && genotype[0] === genotype[0].toUpperCase() && genotype[1] === genotype[0]) {
    return { phenotype: 'مميت سائد (يموت في الرحم)', isLethal: true };
  }
  if (options.isRecessiveLethal && genotype[0] === genotype[0].toLowerCase() && genotype[1] === genotype[0]) {
    return { phenotype: 'مميت متنحي (يموت بعد الولادة/الإنبات)', isLethal: true };
  }
  if (options.isIncompleteDominance) {
    if (genotype[0] === genotype[1]) {
      return {
        phenotype:
          genotype[0] === genotype[0].toUpperCase()
            ? 'صفة نقية أولى (أحمر)'
            : 'صفة نقية ثانية (أبيض)',
        isLethal: false,
      };
    }
    return { phenotype: 'صفة وسطية جديدة (قرنفلي)', isLethal: false };
  }

  return {
    phenotype: hasDominantAllele(genotype) ? 'صفة سائدة' : 'صفة متنحية',
    isLethal: false,
  };
}

function dihybridPhenotype(genotype: string): string {
  const pairA = genotype.slice(0, 2);
  const pairB = genotype.slice(2, 4);
  const hasDomA = hasDominantAllele(pairA);
  const hasDomB = hasDominantAllele(pairB);

  if (hasDomA && hasDomB) return 'سائد للصفتين معا (A_B_)';
  if (hasDomA && !hasDomB) return 'سائد للأولى متنحي للثانية (A_bb)';
  if (!hasDomA && hasDomB) return 'متنحي للأولى سائد للثانية (aaB_)';
  return 'متنحي للصفتين معا (aabb)';
}

function genericPhenotype(genotype: string): string {
  const dominantGenes: string[] = [];
  for (let i = 0; i < genotype.length; i += 2) {
    dominantGenes.push(hasDominantAllele(genotype.slice(i, i + 2)) ? 'D' : 'r');
  }
  return dominantGenes.join('-');
}

function resolvePhenotype(genotype: string, options: PunnettOptions): { phenotype: string; isLethal: boolean } {
  if (genotype.length === 2) return monohybridPhenotype(genotype, options);
  if (genotype.length === 4) return { phenotype: dihybridPhenotype(genotype), isLethal: false };
  return { phenotype: genericPhenotype(genotype), isLethal: false };
}

function monohybridSummary(options: PunnettOptions): {
  ratioSummary: string;
  examTrap: string;
  explanations: string[];
  crossType: string;
} {
  if (options.isDominantLethal || options.isRecessiveLethal) {
    return {
      ratioSummary: 'نسبة الأحياء 2 : 1 (يتحور النمط المندلي 3:1 إلى 2:1 بسبب موت ربع النسل 25%).',
      examTrap:
        'فخ وزاري: في الجينات المميتة، تبلغ نسبة الفاقد 25% من إجمالي النسل، وتكون نسبة الطرز المظهرية بين الأحياء 2 : 1 دائمًا عند تزاوج هجينين.',
      explanations: [
        'تزاوج هجينين ينتج 4 احتمالات: 1 سائد نقي (25%) + 2 هجين (50%) + 1 متنحي (25%).',
        'موت الأفراد النقية المميتة يجعل نسبة الأحياء المتبقية 2 هجين : 1 نقي.',
      ],
      crossType: options.isDominantLethal ? 'lethal_genes_dominant' : 'lethal_genes_recessive',
    };
  }

  if (options.isIncompleteDominance) {
    return {
      ratioSummary: 'نسبة الطرز المظهرية 1 : 2 : 1 (تتطابق نسبة الطرز المظهرية مع الطرز الجينية تمامًا).',
      examTrap:
        'فخ وزاري: في حالة انعدام السيادة، كل طراز مظهري يدل مباشرة على طراز جيني واحد فقط، ولا توجد سيادة تامة.',
      explanations: [
        'لا يسود أي جين على الآخر بل يشتركان معًا في إظهار صفة وسطية جديدة.',
        'النسبة الناتجة: 1 صفة أولى (25%) : 2 صفة وسطية (50%) : 1 صفة ثانية (25%).',
      ],
      crossType: 'incomplete_dominance',
    };
  }

  return {
    ratioSummary: 'نسبة مندلية كاملة: 3 سائد : 1 متنحي (طرز مظهرية)، 1 : 2 : 1 (طرز جينية).',
    examTrap:
      'فخ وزاري: الصفة السائدة قد تكون نقية (AA) بنسبة 25% أو هجينة (Aa) بنسبة 50%، بينما المتنحية دائمًا نقية (aa).',
    explanations: ['قانون مندل الأول (انعزال العوامل الوراثية): تنعزل الجينات أثناء تكوين الأمشاج.'],
    crossType: 'monohybrid_mendelian',
  };
}

function calculatePunnettCore(
  parent1: unknown,
  parent2: unknown,
  options: PunnettOptions = {}
): PunnettResult {
  const p1 = assertValidGenotype(parent1);
  const p2 = assertValidGenotype(parent2);

  const gametes1 = generateGametes(p1);
  const gametes2 = generateGametes(p2);

  const matrix: PunnettCell[][] = [];
  const genotypeFrequencies: Record<string, number> = {};
  const phenotypeFrequencies: Record<string, number> = {};

  for (const sideGamete of gametes2) {
    const row: PunnettCell[] = [];
    for (const topGamete of gametes1) {
      const genotype = combineGametes(topGamete, sideGamete);
      const { phenotype, isLethal } = resolvePhenotype(genotype, options);

      const cell: PunnettCell = {
        gameteTop: topGamete,
        gameteSide: sideGamete,
        genotype,
        phenotype,
        isLethal,
      };
      row.push(cell);

      genotypeFrequencies[genotype] = (genotypeFrequencies[genotype] ?? 0) + 1;
      const frequencyKey = isLethal ? `أفراد ميتة (${phenotype})` : phenotype;
      phenotypeFrequencies[frequencyKey] = (phenotypeFrequencies[frequencyKey] ?? 0) + 1;
    }
    matrix.push(row);
  }

  let ratioSummary = '';
  let examTrap = '';
  let explanations: string[] = [];
  let crossType = 'punnett';

  if (p1.length === 2 && p2.length === 2) {
    const summary = monohybridSummary(options);
    ratioSummary = summary.ratioSummary;
    examTrap = summary.examTrap;
    explanations = summary.explanations;
    crossType = summary.crossType;
  } else if (p1.length === 4 && p2.length === 4) {
    ratioSummary = 'نسبة التوزيع الحر لمندل: 9 : 3 : 3 : 1 (من أصل 16 احتمال).';
    examTrap =
      'فخ وزاري: نسبة 9 : 3 : 3 : 1 تظهر فقط عند تزاوج فردين هجينين في كلا الصفتين (AaBb × AaBb). إذا كان أحد الأبوين نقياً لأي صفة تتغير النسبة تماماً.';
    explanations = [
      'قانون التوزيع الحر (قانون مندل الثاني): توزع جينات الصفتين على الأمشاج توزيعاً حراً ومستقلاً تماماً.',
      'عدد الأمشاج الناتجة من كل فرد هجين = 2^2 = 4 أنواع بنسب متساوية (25% لكل مشيج).',
      'إجمالي احتمالات النسل = 4 أمشاج مذكر × 4 أمشاج مؤنث = 16 فرداً في مربع بانيت.',
    ];
    crossType = 'dihybrid_mendelian';
  } else {
    ratioSummary = `${gametes1.length * gametes2.length} combinations.`;
    examTrap = 'Punnett square for the provided genotypes.';
    explanations = ['Gametes were generated by independent assortment.'];
    crossType = 'punnett';
  }

  const result = matrix as PunnettResult;
  result.parent1Genotype = p1;
  result.parent2Genotype = p2;
  result.gametesParent1 = gametes1;
  result.gametesParent2 = gametes2;
  result.matrix = matrix;
  result.genotypeFrequencies = genotypeFrequencies;
  result.phenotypeFrequencies = phenotypeFrequencies;
  result.ratioSummary = ratioSummary;
  result.explanationsAr = explanations;
  result.ministryExamTrapNote = examTrap;
  result.crossType = crossType;

  return result;
}

export function calculatePunnettSquare(
  parent1: unknown,
  parent2?: unknown,
  options?: PunnettOptions
): PunnettResult {
  if (
    typeof parent1 === 'object' &&
    parent1 !== null &&
    'parent1' in (parent1 as Record<string, unknown>) &&
    'parent2' in (parent1 as Record<string, unknown>)
  ) {
    const input = parent1 as { parent1: unknown; parent2: unknown; options?: PunnettOptions };
    return calculatePunnettCore(input.parent1, input.parent2, input.options ?? (parent2 as PunnettOptions | undefined));
  }

  return calculatePunnettCore(parent1, parent2, options ?? {});
}

export function crossMonohybrid(
  parent1: unknown,
  parent2: unknown,
  options: PunnettOptions = {}
): PunnettResult {
  return calculatePunnettSquare(parent1, parent2, options);
}

export function crossDihybrid(parent1: unknown, parent2: unknown): PunnettResult {
  return calculatePunnettSquare(parent1, parent2, {});
}

export function buildPunnettSquare(
  parent1: unknown,
  parent2?: unknown,
  options?: PunnettOptions
): PunnettResult {
  return calculatePunnettSquare(parent1, parent2, options);
}

export function calculatePunnett(
  parent1: unknown,
  parent2?: unknown,
  options?: PunnettOptions
): PunnettResult {
  return calculatePunnettSquare(parent1, parent2, options);
}

export function generatePunnettSquare(
  parent1: unknown,
  parent2?: unknown,
  options?: PunnettOptions
): PunnettResult {
  return calculatePunnettSquare(parent1, parent2, options);
}

export const punnett = Object.assign(calculatePunnettSquare, {
  validateGenotype,
  assertValidGenotype,
  generateGametes,
  calculate: calculatePunnettSquare,
  calculatePunnettSquare,
  build: buildPunnettSquare,
  buildPunnettSquare,
  crossMonohybrid,
  crossDihybrid,
  generate: generatePunnettSquare,
  generatePunnettSquare,
  calculatePunnett,
});

export const PunnettCalculator = {
  validateGenotype,
  assertValidGenotype,
  generateGametes,
  calculate: calculatePunnettSquare,
  calculatePunnettSquare,
  buildPunnettSquare,
  crossMonohybrid,
  crossDihybrid,
  generatePunnettSquare,
};

export const GeneticsCalculator = PunnettCalculator;

export const GeneticsInheritanceEngine = {
  crossMonohybrid,
  crossDihybrid,
  generateGametes,
  validateGenotype,
  assertValidGenotype,
};

export const punnettSquare = calculatePunnettSquare;

export default punnett;
