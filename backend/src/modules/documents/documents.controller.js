const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { success } = require('../../utils/apiResponse');
const { Readable } = require('stream');
const service = require('./documents.service');

const list = asyncHandler(async (req, res) => {
  const data = await service.list(req.user, req.query);
  success(res, { message: 'Documentos', data });
});

const create = asyncHandler(async (req, res) => {
  const document = await service.createByLandlord(req.user.id, req.validated.body, req.file);
  success(res, { statusCode: 201, message: 'Documento subido', data: { document } });
});

const remove = asyncHandler(async (req, res) => {
  await service.softDelete(req.user.id, Number(req.params.id));
  success(res, { message: 'Documento eliminado' });
});

const download = asyncHandler(async (req, res) => {
  const { url, mimeType, originalName } = await service.getForDownload(
    req.user,
    Number(req.params.id)
  );
  // INC-09: proxy: el backend trae el archivo de Cloudinary y lo reenvía con el token ya validado.
  const upstream = await fetch(url);
  if (!upstream.ok) throw ApiError.notFound('El archivo no existe en el servidor');
  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(originalName)}"`);
  Readable.fromWeb(upstream.body).pipe(res);
});

module.exports = { list, create, remove, download };