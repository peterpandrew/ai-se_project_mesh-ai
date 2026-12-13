import './KnowledgeBase.css';
import { useEffect, useState } from 'react';
import UploadArea from '../../components/UploadArea/UploadArea';
import { deleteDocument, getDocuments, uploadDocument } from '../../utils/api';
import type { KnowledgeDoc } from '../../utils/api';

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState(false);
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

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);
    setError(null);
    try {
      const response = await uploadDocument(file);
      const uploadedDocument = response.data;
      if (!response.success || uploadedDocument === null) {
        throw new Error(
          response.error?.message ?? 'Failed to upload document.',
        );
      }
      setDocuments((currentDocuments) => [
        uploadedDocument,
        ...currentDocuments,
      ]);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Failed to upload document.',
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    setError(null);
    try {
      const response = await deleteDocument(documentId);
      if (!response.success) {
        throw new Error(
          response.error?.message ?? 'Failed to delete document.',
        );
      }
      setDocuments((currentDocuments) =>
        currentDocuments.filter((document) => document._id !== documentId),
      );
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Failed to delete document.',
      );
    }
  };

  return (
    <div className="knowledge-base">
      <h1 className="knowledge-base__title">Manage Your Knowledge Base</h1>
      <section className="knowledge-base__content">
        <p className="knowledge-base__label">Upload documents (PDF)</p>
        <UploadArea onFileSelect={handleFileSelect} isUploading={isUploading} />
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
        {documents.length > 0 && (
          <ul className="knowledge-base__document-list">
            {documents.map((doc) => (
              <li className="knowledge-base__document" key={doc._id}>
                <span>{doc.title}</span>
                <button
                  className="knowledge-base__delete-button"
                  type="button"
                  aria-label={`Delete ${doc.title}`}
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
      </section>
    </div>
  );
}
