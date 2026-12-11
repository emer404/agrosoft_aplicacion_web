import { Inject, Injectable } from '@nestjs/common';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import { TRANSACTION_MANAGER } from '../../../shared/ports/transaction-manager.port';
import type { TransactionManagerPort } from '../../../shared/ports/transaction-manager.port';
import type { EpaTipoCultivoWikiRepository } from '../../../epa_tipos_cultivos_wiki/domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../../epa_tipos_cultivos_wiki/domain/ports/epa-tipo-cultivo-wiki-repository.port';
import type { TipoCultivoWikiRepository } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/tipo-cultivo-wiki-repository.port';

@Injectable()
export class EliminarTipoCultivoWikiUseCase {
  constructor(
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: TipoCultivoWikiRepository,
    @Inject(EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly vinculosRepo: EpaTipoCultivoWikiRepository,
    @Inject(TRANSACTION_MANAGER)
    private readonly tx: TransactionManagerPort,
  ) {}

  /**
   * Borrado lógico (llena deleted_at): se conserva la trazabilidad.
   * En la misma transacción se borran físicamente los vínculos del tipo:
   * el soft-delete no dispara el ON DELETE CASCADE de la FK, y sin esta
   * limpieza quedarían relaciones huérfanas invisibles en la API.
   */
  async execute(clave: number): Promise<{ eliminado: true }> {
    // Se verifica primero la existencia sin tocar nada, para que un id
    // inexistente siga respondiendo 404 y no una limpieza vacía.
    const existente = await this.repositorio.buscar(clave);
    if (!existente) {
      throw new NoEncontradoError('TipoCultivoWiki', clave);
    }

    return this.tx.ejecutarEnTransaccion(async (manager) => {
      const ok = await this.repositorio.eliminar(clave, manager);
      if (!ok) {
        throw new NoEncontradoError('TipoCultivoWiki', clave);
      }
      await this.vinculosRepo.eliminarPorTipoCultivo(clave, manager);
      return { eliminado: true } as const;
    });
  }
}
