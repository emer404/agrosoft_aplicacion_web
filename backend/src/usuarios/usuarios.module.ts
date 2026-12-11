import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RolesModule } from '../roles/roles.module';
import { UsuarioOrmEntity } from './infrastructure/persistence/usuario.orm-entity';
import { UsuarioTypeOrmRepository } from './infrastructure/persistence/usuario-typeorm.repository';
import { USUARIO_REPOSITORY } from './domain/ports/usuario-repository.port';
import { CrearUsuarioUseCase } from './application/use-cases/crear-usuario.use-case';
import { ListarUsuariosUseCase } from './application/use-cases/listar-usuarios.use-case';
import { ActualizarUsuarioUseCase } from './application/use-cases/actualizar-usuario.use-case';
import { ActualizarPerfilUseCase } from './application/use-cases/actualizar-perfil.use-case';
import { EliminarUsuarioUseCase } from './application/use-cases/eliminar-usuario.use-case';
import { RestablecerPasswordUseCase } from './application/use-cases/restablecer-password.use-case';
import { UsuarioController } from './infrastructure/http/controllers/usuario.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioOrmEntity]), RolesModule],
  controllers: [UsuarioController],
  providers: [
    CrearUsuarioUseCase,
    ListarUsuariosUseCase,
    ActualizarUsuarioUseCase,
    ActualizarPerfilUseCase,
    EliminarUsuarioUseCase,
    RestablecerPasswordUseCase,
    {
      provide: USUARIO_REPOSITORY,
      useClass: UsuarioTypeOrmRepository,
    },
  ],
  exports: [USUARIO_REPOSITORY],
})
export class UsuariosModule {}
