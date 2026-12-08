'use strict';

function audit(db, req, action, { entity = null, entityId = null, details = null, userId } = {}) {
  db.prepare('INSERT INTO audit_log (user_id, action, entity, entity_id, ip, details) VALUES (?,?,?,?,?,?)').run(
    userId !== undefined ? userId : req?.user?.id ?? null,
    action,
    entity,
    entityId == null ? null : String(entityId),
    req?.ip ?? null,
    details == null ? null : JSON.stringify(details).slice(0, 2000)
  );
}

module.exports = { audit };
