import { useCallback, useEffect, useState } from 'react';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { About } from './components/About';
import { Contact, DEFAULT_PROJECT_MESSAGE } from './components/Contact';
import { ProjectDialog } from './components/ProjectDialog';
import { SlideBackground } from './components/SlideBackground';
import { PageLoader } from './components/PageLoader';
import { SlideNavigation } from './components/SlideNavigation';
import { reachGoal } from './analytics';
import type { DemoKind } from './types';

export function App() {
  const [demo, setDemo] = useState<DemoKind | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [slide, setSlide] = useState(0);
  const [projectsSeen, setProjectsSeen] = useState(false);
  const [message, setMessage] = useState(DEFAULT_PROJECT_MESSAGE);
  const finishLoading = useCallback(() => setLoaded(true), []);

  const changeSlide = useCallback((index: number) => {
    setSlide(index);
    if (index === 1) setProjectsSeen(true);
  }, []);

  const openProject = useCallback((kind: DemoKind) => {
    setDemo(kind);
    reachGoal('project_open', { project: kind });
  }, []);

  // Экраны для модальных окон нужны, только когда посетитель дошёл до проектов
  useEffect(() => {
    if (!projectsSeen) return;
    const timer = window.setTimeout(() => {
      ['/projects/smartberry.webp', '/projects/learning-course.webp'].forEach(
        (src) => {
          const image = new Image();
          image.decoding = 'async';
          image.src = src;
        },
      );
    }, 400);
    return () => window.clearTimeout(timer);
  }, [projectsSeen]);

  useEffect(() => {
    if (!loaded) return;

    const connection = (
      navigator as Navigator & {
        connection?: { effectiveType?: string; saveData?: boolean };
      }
    ).connection;
    const preloadVideo =
      !connection?.saveData &&
      !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
    let video: HTMLVideoElement | undefined;
    const videoTimer =
      preloadVideo ?
        window.setTimeout(() => {
          video = document.createElement('video');
          video.preload = 'metadata';
          video.muted = true;
          video.src = '/projects/smartberry-scroll.mp4';
          video.load();
        }, 600)
      : undefined;

    return () => {
      if (videoTimer !== undefined) window.clearTimeout(videoTimer);
      if (video) {
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [loaded]);

  return (
    <>
      {!loaded && <PageLoader onComplete={finishLoading} />}
      <div className={`site-shell${loaded ? '' : ' is-loading'}`}>
        <a className='skip' href='#main'>
          Перейти к содержимому
        </a>
        <SlideBackground slide={slide} />
        <SlideNavigation onSlideChange={changeSlide} />
        <main id='main'>
          <Hero />
          <Projects loadPreviews={projectsSeen} onOpen={openProject} />
          <About />
          <div id='contact' className='slide slide-contact' data-slide>
            <Contact message={message} onMessageChange={setMessage} />
          </div>
        </main>
        {demo && <ProjectDialog kind={demo} onClose={() => setDemo(null)} />}
      </div>
    </>
  );
}
