import { reachGoal } from '../analytics';
import { contacts } from '../config/site';
import { ArrowIcon } from './ArrowIcon';

type Props = { message: string; onMessageChange: (message: string) => void };
export const DEFAULT_PROJECT_MESSAGE =
  'Привет! Хочу обсудить проект.\nНужно сделать: …\nДля кого и зачем: …\nЖелаемые сроки и бюджет: …';

export function Contact({ message, onMessageChange }: Props) {
  const text = message.trim() || DEFAULT_PROJECT_MESSAGE;
  const telegramUrl = `https://t.me/${contacts.telegram}`;

  return (
    <section className='contact section'>
      <div className='wrap contact-inner'>
        <div className='contact-copy'>
          <h2>
            Расскажите
            <br />о задаче
          </h2>
          <p>Можно без технического задания. Достаточно описать идею.</p>
          <div className='contact-direct' aria-label='Контакты'>
            <div className='contact-direct-row'>
              <span className='contact-direct-label'>Telegram</span>
              <a
                className='action-link'
                href={telegramUrl}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => reachGoal('telegram_click')}
              >
                <span>@{contacts.telegram}</span>
              </a>
            </div>
            <div className='contact-direct-row'>
              <span className='contact-direct-label'>Email</span>
              <a
                className='action-link'
                href={`mailto:${contacts.email}`}
                onClick={() => reachGoal('email_click')}
              >
                <span>{contacts.email}</span>
              </a>
            </div>
          </div>
        </div>
        <div className='contact-card'>
          <label htmlFor='project-message'>Что хотите сделать?</label>
          <textarea
            id='project-message'
            rows={4}
            value={message}
            onChange={(event) => onMessageChange(event.target.value)}
            placeholder='Например: нужен сайт для студии и запись клиентов через Telegram…'
          />
          <a
            className='button primary'
            href={`${telegramUrl}?text=${encodeURIComponent(text)}`}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() => reachGoal('telegram_click')}
          >
            Написать в Telegram <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
