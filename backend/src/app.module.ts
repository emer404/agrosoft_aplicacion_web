import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InsumosModule } from './insumos/insumos.module';
import { AlmacenesModule } from './almacenes/almacenes.module';
import { CategoriasModule } from './categorias/categorias.module';
import { ProveedoresModule } from './proveedores/proveedores.module';
import { ReservaModule } from './reserva/reserva.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { LoginModule } from './login/login.module';
import { MovimientosInsumosModule } from './movimientos_insumos/movimientos_insumos.module';
import { ActividadesInsumosReservaModule } from './actividades_insumos_reserva/actividades_insumos_reserva.module';
import { ActividadesInsumosUsoModule } from './actividades_insumos_uso/actividades_insumos_uso.module';
import { RolesModule } from './roles/roles.module';
import { PermisosModule } from './permisos/permisos.module';
import { RolPermisosModule } from './rol_permisos/rol_permisos.module';
import { UsuariosPermisosModule } from './usuarios_permisos/usuarios_permisos.module';
import { EmailCodesModule } from './email_codes/email_codes.module';
import { SharedModule } from './shared/shared.module';
import { EmailModule } from './shared/email/email.module';
import { AuthModule } from './shared/auth/auth.module';
import { ClientesModule } from './clientes/clientes.module';
import { ProductosAgroModule } from './productos_agro/productos_agro.module';
import { LotesProduccionModule } from './lotes_produccion/lotes_produccion.module';
import { MovimientosProduccionModule } from './movimientos_produccion/movimientos_produccion.module';
import { VentasModule } from './ventas/ventas.module';
import { VentasDetallesModule } from './ventas_detalles/ventas_detalles.module';
import { FacturasModule } from './facturas/facturas.module';
import { PagosModule } from './pagos/pagos.module';
import { ActividadesModule } from './actividades/actividades.module';
import { ActividadHistorialModule } from './actividad_historial/actividad_historial.module';
import { ActividadesEvidenciasModule } from './actividades_evidencias/actividades_evidencias.module';
import { ActividadesHerramientasModule } from './actividades_herramientas/actividades_herramientas.module';
import { ActividadesResponsablesModule } from './actividades_responsables/actividades_responsables.module';
import { ActividadesServiciosModule } from './actividades_servicios/actividades_servicios.module';
import { AsistenteModule } from './ruta_n8n/asistente/asistente.module';
import { LotesModule } from './lotes/lotes.module';
import { SublotesModule } from './sublotes/sublotes.module';
import { CultivosModule } from './cultivos/cultivos.module';
import { EpasModule } from './epas/epas.module';
import { TiposCultivosWikiModule } from './tipos_cultivos_wiki/tipos_cultivos_wiki.module';
import { WikiTipoEpaModule } from './wiki_tipo_epa/wiki_tipo_epa.module';
import { EpaTiposCultivosWikiModule } from './epa_tipos_cultivos_wiki/epa_tipos_cultivos_wiki.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PerritosModule } from './perritos/perritos.module';
import { DomainExceptionFilter } from './shared/infrastructure/http/domain-exception.filter';

@Module({
  imports: [
    // 1. Configuración de variables de entorno (.env)
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 2. Configuración global de TypeORM para PostgreSQL
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST!,
      port: parseInt(process.env.DB_PORT!, 10),
      username: process.env.DB_USERNAME!,
      password: process.env.DB_PASSWORD!,
      database: process.env.DB_NAME!,

      // Registro automático de entidades de todos los módulos [2]
      autoLoadEntities: true,

      // Sincronización automática (Solo para desarrollo) [1, 2]
      // Desactivado temporalmente por conflictos con tablas existentes
      synchronize: false,
    }),

    // 3. Autenticación: JwtModule global + guard JWT en todos los endpoints
    AuthModule,

    // 4. Importación de módulos específicos
    InsumosModule,
    AlmacenesModule,
    CategoriasModule,
    ProveedoresModule,
    ReservaModule,
    MovimientosInsumosModule,
    ActividadesInsumosReservaModule,
    ActividadesInsumosUsoModule,
    UsuariosModule,
    LoginModule,
    RolesModule,
    PermisosModule,
    RolPermisosModule,
    UsuariosPermisosModule,
    EmailCodesModule,

    // 5. Módulos de ventas (integrados de la rama de Sharit)
    SharedModule, // TransactionManager global (inyectado en los use-cases transaccionales)
    EmailModule, // Envío de correos por SMTP (EmailService global)
    ClientesModule,
    ProductosAgroModule,
    LotesProduccionModule,
    MovimientosProduccionModule,
    VentasModule,
    VentasDetallesModule,
    FacturasModule,
    PagosModule,

    // 6. Módulos de actividades (integrados de la rama de Juan)
    ActividadesModule,
    ActividadHistorialModule,
    ActividadesEvidenciasModule,
    ActividadesHerramientasModule,
    ActividadesResponsablesModule,
    ActividadesServiciosModule,
    AsistenteModule,

    // 7. Módulos de cultivos y lotes (pantallas Cultivos y Lotes)
    LotesModule,
    SublotesModule,
    CultivosModule,

    // 8. Wiki agronómica (enfermedades, plagas, arvenses y deficiencias)
    EpasModule,
    TiposCultivosWikiModule,
    WikiTipoEpaModule,
    EpaTiposCultivosWikiModule,

    // 9. Dashboard: resumen agregado de solo lectura para la pantalla de inicio
    DashboardModule,

    // 10. Venta de perritos (catálogo y ventas, independiente de Ventas)
    PerritosModule,
  ],
  providers: [
    // Traduce errores de dominio y de PostgreSQL a 400/404/409.
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
  ],
})
export class AppModule {}
