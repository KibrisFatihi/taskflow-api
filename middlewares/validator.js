/**
 * Validator Middleware
 * --------------------
 * POST ve PUT isteklerinde gerekli alanların varlığını ve geçerliliğini kontrol eder.
 * Geçersiz veri durumunda 400 Bad Request ile açıklayıcı hata mesajı döndürür.
 */

// Geçerli enum değerleri
const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

/**
 * Görev verisinin doğrulanması
 * @param {Object} data - Doğrulanacak görev verisi
 * @param {boolean} isUpdate - Güncelleme işlemi mi? (PUT için bazı alanlar opsiyonel olabilir)
 * @returns {Object|null} - Hata varsa hata objesi, yoksa null
 */
function validateTask(data, isUpdate = false) {
  const errors = [];

  // title: Zorunlu (create) / Opsiyonel (update)
  if (!isUpdate || data.hasOwnProperty('title')) {
    if (!data.title || typeof data.title !== 'string') {
      errors.push('"title" alanı zorunludur ve string tipinde olmalıdır.');
    } else if (data.title.trim().length === 0) {
      errors.push('"title" alanı boş olamaz.');
    } else if (data.title.length > 200) {
      errors.push('"title" alanı en fazla 200 karakter olabilir.');
    }
  }

  // description: Zorunlu (create) / Opsiyonel (update)
  if (!isUpdate || data.hasOwnProperty('description')) {
    if (!data.description || typeof data.description !== 'string') {
      errors.push('"description" alanı zorunludur ve string tipinde olmalıdır.');
    } else if (data.description.trim().length === 0) {
      errors.push('"description" alanı boş olamaz.');
    } else if (data.description.length > 2000) {
      errors.push('"description" alanı en fazla 2000 karakter olabilir.');
    }
  }

  // status: Opsiyonel (create - default: pending) / Opsiyonel (update)
  if (data.hasOwnProperty('status')) {
    if (!VALID_STATUSES.includes(data.status)) {
      errors.push(`"status" alanı geçersiz. Geçerli değerler: ${VALID_STATUSES.join(', ')}`);
    }
  }

  // priority: Zorunlu (create) / Opsiyonel (update)
  if (!isUpdate || data.hasOwnProperty('priority')) {
    if (!data.priority || !VALID_PRIORITIES.includes(data.priority)) {
      errors.push(`"priority" alanı zorunludur ve geçerli değerler: ${VALID_PRIORITIES.join(', ')}`);
    }
  }

  // assignee: Zorunlu (create) / Opsiyonel (update)
  if (!isUpdate || data.hasOwnProperty('assignee')) {
    if (!data.assignee || typeof data.assignee !== 'string') {
      errors.push('"assignee" alanı zorunludur ve string tipinde olmalıdır.');
    } else if (data.assignee.trim().length === 0) {
      errors.push('"assignee" alanı boş olamaz.');
    } else if (data.assignee.length > 100) {
      errors.push('"assignee" alanı en fazla 100 karakter olabilir.');
    }
  }

  return errors.length > 0 ? { errors } : null;
}

/**
 * Create (POST) için validator middleware
 */
function validateCreate(req, res, next) {
  const validationError = validateTask(req.body, false);
  if (validationError) {
    return res.status(400).json({
      success: false,
      message: 'Doğrulama hatası',
      errors: validationError.errors
    });
  }
  next();
}

/**
 * Update (PUT) için validator middleware
 */
function validateUpdate(req, res, next) {
  const validationError = validateTask(req.body, true);
  if (validationError) {
    return res.status(400).json({
      success: false,
      message: 'Doğrulama hatası',
      errors: validationError.errors
    });
  }
  next();
}

/**
 * ID parametresi doğrulama (UUID format kontrolü)
 */
function validateId(req, res, next) {
  const { id } = req.params;
  // Basit UUID v4 format kontrolü (uuid paketi kullanıyorsak daha katı olabilir)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz ID formatı. UUID v4 bekleniyor.'
    });
  }
  next();
}

module.exports = {
  validateCreate,
  validateUpdate,
  validateId,
  VALID_STATUSES,
  VALID_PRIORITIES
};