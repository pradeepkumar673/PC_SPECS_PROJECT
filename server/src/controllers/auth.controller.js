import { getCookieConfig } from '../config/env.js';

export function createAuthController({ authService, envSource = process.env }) {
  const cookieConfig = getCookieConfig(envSource);

  function setSessionCookies(res, { token, csrfToken }) {
    res.cookie(cookieConfig.authCookieName, token, {
      httpOnly: true,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
      maxAge: cookieConfig.maxAgeMs,
    });

    res.cookie(cookieConfig.csrfCookieName, csrfToken, {
      httpOnly: false,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
      maxAge: cookieConfig.maxAgeMs,
    });
  }

  function clearSessionCookies(res) {
    res.clearCookie(cookieConfig.authCookieName, {
      httpOnly: true,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
    });
    res.clearCookie(cookieConfig.csrfCookieName, {
      httpOnly: false,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
    });
  }

  async function register(req, res, next) {
    try {
      const { user, token, csrfToken } = await authService.register(req.validated.body);
      setSessionCookies(res, { token, csrfToken });
      res.status(201).json({ data: { user, csrfToken } });
    } catch (err) {
      next(err);
    }
  }

  async function login(req, res, next) {
    try {
      const { user, token, csrfToken } = await authService.login(req.validated.body);
      setSessionCookies(res, { token, csrfToken });
      res.status(200).json({ data: { user, csrfToken } });
    } catch (err) {
      next(err);
    }
  }

  function logout(_req, res) {
    clearSessionCookies(res);
    res.status(200).json({ data: { loggedOut: true } });
  }

  function me(req, res) {
    let csrfToken = req.cookies?.[cookieConfig.csrfCookieName];
    if (!csrfToken) {
      csrfToken = authService.generateCsrfToken();
      res.cookie(cookieConfig.csrfCookieName, csrfToken, {
        httpOnly: false,
        secure: cookieConfig.secure,
        sameSite: cookieConfig.sameSite,
        path: cookieConfig.path,
        maxAge: cookieConfig.maxAgeMs,
      });
    }
    res.status(200).json({ data: { user: req.user, csrfToken } });
  }

  return {
    register,
    login,
    logout,
    me,
  };
}
