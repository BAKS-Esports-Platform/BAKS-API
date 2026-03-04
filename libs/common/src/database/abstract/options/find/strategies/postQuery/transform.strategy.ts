import { OneDataDto } from '@app/common/contracts/pagination';
import { PostFindStrategy } from '../../strategy.interface';

export class TransformStrategy<TEntity>
  implements PostFindStrategy<TEntity, 'transform'>
{
  key = 'transform' as const;

  async postProcess(
    docOrDocs: TEntity,
    value?: boolean,
  ): Promise<TEntity | null> {
    if (!docOrDocs || !value) return docOrDocs;
    return this.doTransform(docOrDocs);
  }

  private doTransform(doc: TEntity): TEntity {
    const transform = new OneDataDto<TEntity>(doc, true);
    return transform.data;
  }
}
