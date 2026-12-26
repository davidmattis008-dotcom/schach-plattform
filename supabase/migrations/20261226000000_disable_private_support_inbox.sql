revoke execute on function public.support_create_ticket(text, text, text) from public, anon, authenticated;
revoke execute on function public.support_list_my_tickets() from public, anon, authenticated;
revoke execute on function public.admin_list_support_tickets(text) from public, anon, authenticated;
revoke execute on function public.support_list_ticket_messages(uuid) from public, anon, authenticated;
revoke execute on function public.support_reply(uuid, text) from public, anon, authenticated;
revoke execute on function public.support_set_ticket_status(uuid, text) from public, anon, authenticated;

notify pgrst, 'reload schema';
