import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { iniciarSesionWhatsapp } from '../lib/notificaciones.js';

const router = Router();

router.post('/iniciar', requireAuth, async (req, res) => {
  const supabase = req.supabase;

  const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', req.user.id).single();

  if (!profile?.tenant_id) {
    return res.status(403).json({ error: 'No perteneces a ninguna empresa' });
  }

  const resultado = await iniciarSesionWhatsapp(profile.tenant_id);

  if (!resultado.ok) {
    await supabase
      .from('whatsapp_instances')
      .update({ status: 'error', last_error: resultado.error })
      .eq('tenant_id', profile.tenant_id);

    return res.status(502).json({ error: resultado.error });
  }

  await supabase
    .from('whatsapp_instances')
    .update({ status: 'conectando', qr_code: resultado.data?.qr ?? null, last_error: null })
    .eq('tenant_id', profile.tenant_id);

  res.json({ qr: resultado.data?.qr ?? null });
});

export default router;
