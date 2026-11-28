import './Intro.css';
import { useNavigate } from 'react-router-dom';

export default function Intro() {
  const navigate = useNavigate();

  return (
    <main className="intro">
      <div className="intro__content">
        <div className="intro__heading">
          <h1 className="intro__title">Welcome to Mesh AI</h1>
          <span className="intro__mark" aria-hidden="true">
            <span className="intro__mark-element intro__mark-element_1" />
            <span className="intro__mark-element intro__mark-element_2" />
            <span className="intro__mark-element intro__mark-element_3" />
            <span className="intro__mark-element intro__mark-element_4" />
            <span className="intro__mark-element intro__mark-element_5" />
            <span className="intro__mark-element intro__mark-element_6" />
          </span>
        </div>
        <section className="intro__features" aria-label="Mesh AI features">
          <article className="intro__feature-card">
            <div className="intro__feature-card-content">
              <img
                className="intro__icon intro__icon_document"
                src="/feature-document.png"
                alt="Document"
              />
              <p className="intro__feature-description">
                Keep your important documents together in one searchable place.
              </p>
            </div>
          </article>
          <article className="intro__feature-card">
            <div className="intro__feature-card-content">
              <img
                className="intro__icon intro__icon_folders"
                src="/feature-folders.png"
                alt="Folders"
              />
              <p className="intro__feature-description">
                Chat naturally and find the information you need in your files.
              </p>
            </div>
          </article>
          <article className="intro__feature-card">
            <div className="intro__feature-card-content">
              <img
                className="intro__icon intro__icon_sparkles"
                src="/feature-ai-sparkles.png"
                alt="Sparkles"
              />
              <p className="intro__feature-description">
                Find relevant details and move from questions to clear next
                steps.
              </p>
            </div>
          </article>
        </section>
        <div className="intro__action">
          <p className="intro__instruction">
            Start by creating your Organization's Knowledge Base.
          </p>
          <button
            className="intro__start-button"
            type="button"
            onClick={() => navigate('/knowledge')}
          >
            Start
          </button>
        </div>
      </div>
    </main>
  );
}
