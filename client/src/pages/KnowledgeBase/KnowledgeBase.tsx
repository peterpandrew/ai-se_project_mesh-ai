import './KnowledgeBase.css';
import { useEffect, useState } from 'react';
import UploadArea from '../../components/UploadArea/UploadArea';
import { getDocuments } from '../../utils/api';
import type { KnowledgeDoc } from '../../utils/api';

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getDocuments();
        if (!response.success || response.data === null) {
          throw new Error(
            response.error?.message ?? 'Failed to load documents.',
          );
        }
        const loadedDocuments = response.data;
        setDocuments((currentDocuments) => {
          const currentIds = new Set(
            currentDocuments.map((document) => document._id),
          );
          return [
            ...currentDocuments,
            ...loadedDocuments.filter(
              (document) => !currentIds.has(document._id),
            ),
          ];
        });
      } catch {
        setError('Failed to load documents.');
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const handleFileSelect = (file: File) => {
    const newDoc: KnowledgeDoc = {
      _id: Date.now().toString(),
      title: file.name,
      fileName: file.name,
      userId: 'local',
      createdAt: new Date().toISOString(),
    };

    setDocuments((currentDocuments) => [newDoc, ...currentDocuments]);
  };

  const handleDeleteDocument = (documentId: string) => {
    setDocuments((currentDocuments) =>
      currentDocuments.filter((document) => document._id !== documentId),
    );
  };

  return (
    <div className="knowledge-base">
      <h1 className="knowledge-base__title">Manage Your Knowledge Base</h1>
      <section className="knowledge-base__content">
        <p className="knowledge-base__label">Upload documents (PDF)</p>
        <UploadArea onFileSelect={handleFileSelect} />
        {isLoading && (
          <p className="knowledge-base__status" role="status">
            Loading documents...
          </p>
        )}
        {!isLoading && error !== null && (
          <p className="knowledge-base__error" role="alert">
            {error}
          </p>
        )}
        {!isLoading && error === null && documents.length === 0 && (
          <p className="knowledge-base__empty" role="status">
            No documents yet.
          </p>
        )}
        {error === null && documents.length > 0 && (
          <ul className="knowledge-base__document-list">
            {documents.map((doc) => (
              <li className="knowledge-base__document" key={doc._id}>
                <span>{doc.fileName}</span>
                <button
                  className="knowledge-base__delete-button"
                  type="button"
                  aria-label={`Delete ${doc.fileName}`}
                  onClick={() => handleDeleteDocument(doc._id)}
                >
                  <svg
                    className="knowledge-base__delete-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 6L6 18M6 6L18 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button className="knowledge-base__save-button" type="button">
          Save
        </button>
      </section>
    </div>
  );
}
