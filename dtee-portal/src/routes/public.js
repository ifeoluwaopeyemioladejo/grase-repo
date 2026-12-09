'use strict';
const express = require('express');
const { rateLimit, hit, isBlocked } = require('../security/ratelimit');
const { audit } = require('../security/audit');
const { redeem } = require('../services/pins');
const { reportCard } = require('../services/results');
const { intId, str } = require('./guards');

module.exports = ({ db, config, secrets }) => {
  const r = express.Router();

  const publishedTerms = () =>
    db.prepare(
      `SELECT t.id, t.name, a.name AS session_name FROM terms t JOIN academic_sessions a ON a.id = t.session_id
        WHERE t.results_published = 1 ORDER BY a.name DESC, t.id DESC`
    ).all();

  r.get('/', (req, res) => {
    const news = db.prepare(`SELECT * FROM announcements WHERE audience = 'public' ORDER BY published_at DESC LIMIT 3`).all();
    res.render('site/home', { title: 'Home', news });
  });
  r.get('/about', (req, res) => res.render('site/about', { title: 'About us' }));
  const gallery = require('../../config/gallery.json');
  r.get('/gallery', (req, res) => res.render('site/gallery', { title: 'Photo gallery', gallery }));
  r.get('/admissions', (req, res) => res.render('site/admissions', { title: 'Admissions' }));
  r.get('/contact', (req, res) => res.render('site/contact', { title: 'Contact' }));
  r.get('/news', (req, res) => {
    const news = db.prepare(`SELECT * FROM announcements WHERE audience = 'public' ORDER BY published_at DESC LIMIT 50`).all();
    res.render('site/news', { title: 'News & events', news });
  });

  // Scratch-card result checker: limited per IP, and wrong PINs are also limited per card serial,
  // so guessing a card's PIN stays slow even if an attacker rotates IP addresses.
  const limiter = rateLimit(db, 'pin', config.rateLimits.pinPerIp, { message: 'Too many result-check attempts. Please wait 15 minutes.' });

  r.get('/check-result', (req, res) => res.render('site/check-result', { title: 'Check result', terms: publishedTerms(), error: null, form: {} }));

  r.post('/check-result', limiter, (req, res) => {
    const form = { admissionNo: str(req.body.admission_no, 40), serial: str(req.body.serial, 20), termId: intId(req.body.term_id) };
    const terms = publishedTerms();
    const fail = (msg) => res.status(400).render('site/check-result', { title: 'Check result', terms, error: msg, form });
    if (!form.termId || !terms.some((t) => t.id === form.termId)) return fail('Select a term whose results have been published.');
    const cardKey = `pin-card|${form.serial.toUpperCase()}`;
    const cardBlocked = () => res.status(429).render('error', { title: 'Card temporarily blocked', message: 'Too many wrong PINs for this card. Try again in an hour.' });
    if (isBlocked(db, cardKey, config.rateLimits.pinPerCard)) return cardBlocked();
    const outcome = redeem(db, secrets.pinPepper, {
      serial: form.serial,
      pin: str(req.body.pin, 30),
      admissionNo: form.admissionNo,
      termId: form.termId,
    });
    if (!outcome.ok) {
      audit(db, req, 'pin.failed', { details: { serial: form.serial, reason: outcome.reason } });
      if (outcome.reason === 'invalid' && !hit(db, cardKey, config.rateLimits.pinPerCard).allowed) return cardBlocked();
      const messages = {
        exhausted: 'This card has reached its maximum number of uses.',
        expired: 'This card has expired.',
        bound: 'This card has already been used for another student.',
        term: 'This card is not valid for the selected term.',
      };
      return fail(messages[outcome.reason] || 'The details you entered are not correct.');
    }
    audit(db, req, 'pin.used', { entity: 'student', entityId: outcome.student.id, details: { serial: form.serial } });
    const card = reportCard(db, outcome.student.id, form.termId);
    res.set('Cache-Control', 'no-store');
    res.render('portal/report-card', { title: 'Report card', card, usesLeft: outcome.usesLeft, backHref: '/check-result' });
  });

  r.get('/healthz', (req, res) => res.type('text').send('ok'));
  return r;
};
