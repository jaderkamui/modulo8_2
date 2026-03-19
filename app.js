const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(fileUpload());

app.get('/', (req, res) => {
  res.send(`
    <h1>Subida de Avatar</h1>
    <form action="/upload/avatar/123" method="POST" enctype="multipart/form-data">
      <input type="file" name="avatar" accept=".png,.jpg,.jpeg,.gif" required />
      <button type="submit">Subir avatar</button>
    </form>
  `);
});

app.post('/upload/avatar/:userId', async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0 || !req.files.avatar) {
      return res.status(400).json({
        error: 'No se envió ningún archivo con el campo avatar'
      });
    }

    const avatar = req.files.avatar;
    const { userId } = req.params;

    const extensionesPermitidas = ['png', 'jpg', 'jpeg', 'gif'];
    const extension = avatar.name.split('.').pop().toLowerCase();

    if (!extensionesPermitidas.includes(extension)) {
      return res.status(400).json({
        error: `Extensión no permitida. Solo se aceptan: ${extensionesPermitidas.join(', ')}`
      });
    }

    const uploadPath = path.join(__dirname, 'uploads', 'avatars');

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    const nombreArchivo = `${userId}.${extension}`;
    const rutaDestino = path.join(uploadPath, nombreArchivo);

    await avatar.mv(rutaDestino);

    res.status(200).json({
      mensaje: 'Avatar subido exitosamente',
      archivo: nombreArchivo,
      userId: userId
    });
  } catch (error) {
    console.error('❌ Error al subir avatar:', error.message);
    res.status(500).json({
      error: 'Error interno del servidor al subir el avatar'
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});