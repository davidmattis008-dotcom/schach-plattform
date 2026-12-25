revoke all on function public.send_direct_message(uuid, text) from public, anon, authenticated;
revoke all on function public.get_direct_messages(uuid) from public, anon, authenticated;
revoke all on function public.get_unread_direct_message_counts() from public, anon, authenticated;
revoke all on function public.mark_direct_messages_read(uuid) from public, anon, authenticated;

notify pgrst, 'reload schema';
