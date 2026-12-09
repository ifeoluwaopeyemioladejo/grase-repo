'use strict';

/**
 * requireAuth enforces, in order: logged in, second factor passed (if enrolled),
 * mandatory 2FA enrolment for privileged roles, and forced password change.
 */
function requireAuth(config) {
  return (req, res, next) => {
    if (!req.user) return res.redirect(303, `/login?next=${encodeURIComponent(req.originalUrl)}`);
    if (req.user.totpEnabled && !req.session.mfaPassed) return res.redirect(303, '/login/2fa');
    const allowList = ['/account/password', '/account/2fa', '/logout'];
    if (allowList.includes(req.path) || allowList.includes(req.originalUrl.split('?')[0])) return next();
    if (req.user.mustChangePassword) return res.redirect(303, '/account/password');
    if (config.mfaRequiredRoles.includes(req.user.role) && !req.user.totpEnabled) return res.redirect(303, '/account/2fa');
    next();
  };
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).render('error', { title: 'Forbidden', message: 'You do not have access to this page.' });
    }
    next();
  };
}

const intId = (v) => {
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);

module.exports = { requireAuth, requireRole, intId, str };
