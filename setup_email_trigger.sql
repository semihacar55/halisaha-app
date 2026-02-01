-- Create a function to send email notification
create or replace function public.send_offline_message_notification()
returns trigger as $$
declare
  recipient_id uuid;
  recipient_email text;
  recipient_last_seen timestamptz;
  sender_name text;
  resend_api_key text := 'YOUR_RESEND_API_KEY_HERE'; -- USER MUST REPLACE THIS
  email_subject text;
  email_html text;
  response_status int;
  response_body text;
begin
  -- 1. Identify the Recipient
  -- If it's a conversation, we need to find the OTHER member.
  -- Currently we assume 1-on-1 for simplicity, or we broadcast to all offline members.
  
  -- Finding the recipient (Simple case: Direct Message)
  -- We need to look up who is in the conversation besides the sender
  
  -- LOOP through other members of the conversation
  for recipient_id in 
    select user_id from public.conversation_members 
    where conversation_id = new.conversation_id 
    and user_id != new.sender_id
  loop
    
    -- Get Recipient Info
    select email, last_seen into recipient_email, recipient_last_seen
    from public.profiles
    where id = recipient_id;
    
    -- Get Sender Name
    select full_name into sender_name
    from public.profiles
    where id = new.sender_id;
    
    -- CHECK IF OFFLINE (e.g., last seen > 5 minutes ago)
    if recipient_last_seen < (now() - interval '5 minutes') or recipient_last_seen is null then
    
      email_subject := 'Yeni Mesaj: ' || sender_name;
      email_html := '<p><strong>' || sender_name || '</strong> size yeni bir mesaj gönderdi:</p><blockquote>' || new.content || '</blockquote><p><a href="https://solar-cassini.vercel.app">Hemen Cevapla</a></p>';

      -- Send Email using pg_net (POST request to Resend)
      -- NOTE: User needs to ensure pg_net is enabled and they have an API Key
      
      -- Only send if API key is not the placeholder
      if resend_api_key != 'YOUR_RESEND_API_KEY_HERE' then
          perform extensions.net_http_post(
              url := 'https://api.resend.com/emails',
              headers := jsonb_build_object(
                  'Authorization', 'Bearer ' || resend_api_key,
                  'Content-Type', 'application/json'
              ),
              body := jsonb_build_object(
                  'from', 'onboarding@resend.dev', -- 'Solar Cassini <noreply@yourdomain.com>',
                  'to', recipient_email,
                  'subject', email_subject,
                  'html', email_html
              )
          );
      end if;
      
    end if;
  end loop;

  return new;
end;
$$ language plpgsql security definer;

-- Trigger Definition
drop trigger if exists on_new_message_notification on public.messages;
create trigger on_new_message_notification
  after insert on public.messages
  for each row execute procedure public.send_offline_message_notification();
