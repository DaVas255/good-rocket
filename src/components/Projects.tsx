import { useState } from 'react';
import { works } from '../config/works';
import type { DemoKind } from '../types';
import { ArrowIcon } from './ArrowIcon';
import './Projects.css';

type Props = {
  // До первого показа слайда загружаем только выбранное превью
  loadPreviews: boolean;
  onOpen: (kind: DemoKind) => void;
};

export function Projects({ loadPreviews, onOpen }: Props) {
  const [index, setIndex] = useState(0);
  const work = works[index];

  return (
    <section
      id='work'
      className='work section slide'
      aria-labelledby='work-title'
    >
      <div className='wrap'>
        <header className='works-header'>
          <h2 id='work-title'>Примеры наших работ.</h2>
        </header>

        <div className='works-layout'>
          <ul className='works-list' aria-label='Проекты'>
            {works.map((item, position) => (
              <li key={item.kind}>
                <button
                  type='button'
                  aria-current={index === position ? 'true' : undefined}
                  onClick={() => setIndex(position)}
                >
                  <small>{item.type}</small>
                  <span>{item.navTitle ?? item.title}</span>
                </button>
              </li>
            ))}
          </ul>

          <article className='works-view' aria-label={work.title}>
            <span className='works-announcement' role='status'>
              {work.title}, проект {index + 1} из {works.length}
            </span>
            <div className={`works-preview works-preview--${work.kind}`}>
              {works.map((item, position) => (
                <div
                  className={`works-frame works-frame-${item.kind}`}
                  key={item.kind}
                  aria-hidden={position !== index}
                >
                  {(loadPreviews || position === index) &&
                    item.previews
                      .slice(0, item.kind === 'wedding' ? 2 : item.previews.length)
                      .map(({ src, alt }) => (
                        <img
                          key={src}
                          src={src}
                          alt={alt}
                          loading='lazy'
                          decoding='async'
                        />
                      ))}
                </div>
              ))}
            </div>

            <button
              type='button'
              className='action-link works-details'
              aria-label={`Подробнее о проекте «${work.title}»`}
              onClick={() => onOpen(work.kind)}
            >
              <span>Подробнее</span>
              <ArrowIcon />
            </button>

            <div className='works-summaries'>
              {works.map((item, position) => (
                <dl
                  className='works-summary'
                  key={item.kind}
                  aria-hidden={position !== index}
                >
                  <div>
                    <dt>Задача</dt>
                    <dd>{item.task}</dd>
                  </div>
                  <div>
                    <dt>Что сделали</dt>
                    <dd>{item.solution}</dd>
                  </div>
                </dl>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
