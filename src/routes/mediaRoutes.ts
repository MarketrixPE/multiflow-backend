import express from "express";
import * as MediaController from "../controllers/MediaController";

/**
 * mediaRoutes
 *
 * Rotas públicas (SEM AUTENTICAÇÃO) para servir arquivos de mídia
 * Usado por webhooks e integrações externas (N8N, Make, Zapier, etc)
 *
 * URL final: http://seu-dominio.com/media/:companyId/:filename
 * Exemplo: http://localhost:8080/media/1/audio_123456.ogg
 */

const mediaRoutes = express.Router();

/**
 * GET /media/:companyId/:filename
 *
 * Serve arquivos de mídia publicamente
 *
 * @param companyId - ID da empresa (número)
 * @param filename - Nome do arquivo (sem path traversal)
 *
 * @returns Stream do arquivo com headers apropriados
 *
 * @example
 * GET /media/1/audio_123456.ogg
 * GET /media/2/image_987654.jpg
 * GET /media/3/document_111222.pdf
 */
mediaRoutes.get("/:companyId/:filename", MediaController.getMedia);

export default mediaRoutes;
