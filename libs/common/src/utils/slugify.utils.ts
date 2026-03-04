import slugify from 'slugify';
import { Repository } from 'typeorm';

export async function slug<TEntity extends { slug: string }>(
  name: string,
  repository: Repository<TEntity>,
): Promise<string> {
  const cleanedName = name.replace(/[*+~._ьъ()'"!:@-]/g, '');
  const slug = slugify(cleanedName);
  const obj = await repository
    .createQueryBuilder('object')
    .select('object.slug')
    .where('object.slug LIKE :slug', { slug: `%${slug}%` })
    .getMany();
  if (obj.length > 0) {
    const last_slug = obj[obj.length - 1];
    const slug_split = last_slug.slug.split('_');
    if (slug_split.length > 1) {
      const number = slug_split[slug_split.length - 1];
      slug_split.splice(-1, 1, String(Number(number) + 1));
      return slug_split.join('_');
    }
    return `${slug}_1`;
  }
  return slug;
}
