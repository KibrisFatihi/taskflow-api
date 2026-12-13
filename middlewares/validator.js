// Validator Middleware - POST/PUT isteklerinde alan doğrulama yapar

const { validate: uuidValidate } = require('uuid');

const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];

function validateCreateTask(req, res, next) {
  const { title, description, priority, assignee, status } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push('"title" alanı zorunludur ve boş olamaz.');
  } else if (title.length > 200) {
    errors.push('"title" alanı en fazla 200 karakter olabilir.');
  }

  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    errors.push('"description" alanı zorunludur ve boş olamaz.');
  } else if (description.length > 2000) {
    errors.push('"description" alanı en fazla 2000 karakter olabilir.');
  }

  if (!priority || !VALID_PRIORITIES.includes(priority)) {
    errors.push(`"priority" alanı zorunludur. Geçerli değerler: ${VALID_PRIORITIES.join(', ')}`);
  }

  if (!assignee || typeof assignee !== 'string' || assignee.trim().length === 0) {
    errors.push('"assignee" alanı zorunludur ve boş olamaz.');
  } else if (assignee.length > 100) {
    errors.push('"assignee" alanı en fazla 100 karakter olabilir.');
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`"status" alanı geçersiz. Geçerli değerler: ${VALID_STATUSES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Doğrulama hatası',
      errors
    });
  }

  next();
}

function validateUpdateTask(req, res, next) {
  const { title, description, priority, assignee, status } = req.body;
  const errors = [];

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('"title" alanı boş olamaz.');
    } else if (title.length > 200) {
      errors.push('"title" alanı en fazla 200 karakter olabilir.');
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string' || description.trim().length === 0) {
      errors.push('"description" alanı boş olamaz.');
    } else if (description.length > 2000) {
      errors.push('"description" alanı en fazla 2000 karakter olabilir.');
    }
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    errors.push(`"priority" alanı geçersiz. Geçerli değerler: ${VALID_PRIORITIES.join(', ')}`);
  }

  if (assignee !== undefined) {
    if (typeof assignee !== 'string' || assignee.trim().length === 0) {
      errors.push('"assignee" alanı boş olamaz.');
    } else if (assignee.length > 100) {
      errors.push('"assignee" alanı en fazla 100 karakter olabilir.');
    }
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`"status" alanı geçersiz. Geçerli değerler: ${VALID_STATUSES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Doğrulama hatası',
      errors
    });
  }

  next();
}

function validateId(req, res, next) {
  const { id } = req.params;
  if (!uuidValidate(id)) {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz ID formatı. UUID bekleniyor.'
    });
  }
  next();
}

module.exports = {
  validateCreateTask,
  validateUpdateTask,
  validateId,
  VALID_STATUSES,
  VALID_PRIORITIES
};