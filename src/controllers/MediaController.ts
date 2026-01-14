import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import AppError from "../errors/AppError";
import logger from "../utils/logger";

/**
 * MediaController
 *
 * Controller responsável por servir arquivos de mídia publicamente
 * para webhooks e integrações externas (N8N, Make, Zapier, etc)
 */

export const getMedia = async (req: Request, res: Response): Promise<void> => {
  const { companyId, filename } = req.params;

  try {
    // 1. VALIDAÇÕES BÁSICAS
    if (!companyId || !filename) {
      throw new AppError("Parâmetros inválidos", 400);
    }

    // 2. PREVENIR PATH TRAVERSAL ATTACK
    if (
      filename.includes("..") ||
      filename.includes("/") ||
      filename.includes("\\") ||
      filename.includes("%2e") ||
      filename.includes("%2f")
    ) {
      logger.warn(`⚠️ [MEDIA] Tentativa de path traversal detectada: ${filename} - IP: ${req.ip}`);
      throw new AppError("Nome de arquivo inválido", 400);
    }

    // 3. VALIDAR COMPANY ID (APENAS NÚMEROS)
    if (!/^\d+$/.test(companyId)) {
      logger.warn(`⚠️ [MEDIA] Company ID inválido: ${companyId} - IP: ${req.ip}`);
      throw new AppError("Company ID inválido", 400);
    }

    // 4. CONSTRUIR CAMINHO COMPLETO DO ARQUIVO
    const publicFolder = path.resolve(__dirname, "..", "..", "public");
    const filePath = path.join(publicFolder, `company${companyId}`, filename);

    // 5. VERIFICAR SE ARQUIVO EXISTE
    if (!fs.existsSync(filePath)) {
      logger.warn(`⚠️ [MEDIA] Arquivo não encontrado: ${filePath}`);
      throw new AppError("Arquivo não encontrado", 404);
    }

    // 6. VERIFICAR SE É REALMENTE UM ARQUIVO (NÃO DIRETÓRIO)
    const stats = fs.statSync(filePath);
    if (!stats.isFile()) {
      logger.warn(`⚠️ [MEDIA] Tentativa de acesso a diretório: ${filePath}`);
      throw new AppError("Recurso inválido", 400);
    }

    // 7. DETECTAR MIMETYPE AUTOMATICAMENTE
    const mimeTypes: { [key: string]: string } = {
      // Imagens
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".bmp": "image/bmp",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".ico": "image/x-icon",

      // Vídeos
      ".mp4": "video/mp4",
      ".avi": "video/x-msvideo",
      ".mov": "video/quicktime",
      ".wmv": "video/x-ms-wmv",
      ".flv": "video/x-flv",
      ".webm": "video/webm",
      ".mkv": "video/x-matroska",

      // Áudios
      ".mp3": "audio/mpeg",
      ".ogg": "audio/ogg",
      ".oga": "audio/ogg",
      ".opus": "audio/opus",
      ".wav": "audio/wav",
      ".m4a": "audio/mp4",
      ".aac": "audio/aac",
      ".wma": "audio/x-ms-wma",

      // Documentos
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".ppt": "application/vnd.ms-powerpoint",
      ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      ".txt": "text/plain",
      ".csv": "text/csv",
      ".json": "application/json",
      ".xml": "application/xml",

      // Compactados
      ".zip": "application/zip",
      ".rar": "application/x-rar-compressed",
      ".7z": "application/x-7z-compressed",
      ".tar": "application/x-tar",
      ".gz": "application/gzip",

      // Outros
      ".html": "text/html",
      ".css": "text/css",
      ".js": "application/javascript"
    };

    const ext = path.extname(filename).toLowerCase();
    const mimetype = mimeTypes[ext] || "application/octet-stream";

    // 8. OBTER TAMANHO DO ARQUIVO
    const fileSize = stats.size;
    const fileSizeKB = (fileSize / 1024).toFixed(2);

    // 9. CONFIGURAR HEADERS DE RESPOSTA
    res.setHeader("Content-Type", mimetype);
    res.setHeader("Content-Length", fileSize);
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);

    // Cache por 1 ano (arquivos são imutáveis)
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    // 10. LOG DE ACESSO
    logger.info(
      `📤 [MEDIA] Servindo: company${companyId}/${filename} ` +
      `(${fileSizeKB} KB, ${mimetype}) - IP: ${req.ip}`
    );

    // 11. CRIAR STREAM E ENVIAR ARQUIVO
    const fileStream = fs.createReadStream(filePath);

    // Tratamento de erros do stream
    fileStream.on("error", (error) => {
      logger.error(`❌ [MEDIA] Erro ao enviar arquivo: ${error.message}`);
      if (!res.headersSent) {
        res.status(500).json({ error: "Erro ao enviar arquivo" });
      }
    });

    // Enviar arquivo
    fileStream.pipe(res);

  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ error: error.message });
    } else {
      logger.error(`❌ [MEDIA] Erro inesperado: ${error.message}`);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  }
};

export default { getMedia };
