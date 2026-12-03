import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, ChevronDown } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { ClinicPhotoFrame } from '../../components/EditorialVisuals';
import { EmptyState } from '../../components/ClinicUI';

export function JournalArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const { publicData, t, locale } = useClinic();
  const isUr = locale === 'ur';
  const [tocOpen, setTocOpen] = useState(false);

  const articles = publicData?.journalArticles || [];
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-16">
        <EmptyState
          icon={BookOpen}
          title={isUr ? 'مضمون دستیاب نہیں ہے' : 'Article not found'}
          description={
            isUr
              ? 'یہ تعلیمی رہنمائی منتقل کر دی گئی ہے یا فی الحال شائع نہیں ہے۔'
              : 'This educational guide may have been moved or is not currently published.'
          }
          action={
            <Link
              to="/journal"
              className="h-11 inline-flex items-center rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D]"
            >
              {isUr ? 'جرنل پر واپس جائیں' : 'Back to Journal'}
            </Link>
          }
        />
      </div>
    );
  }

  const blocks = article.body.split('\n\n').filter(Boolean);
  const headings = blocks
    .filter((b) => b.startsWith('### '))
    .map((b, i) => ({ id: `sec-${i}`, text: b.replace('### ', '') }));

  const related = articles.filter((a) => a.id !== article.id).slice(0, 2);

  return (
    <article className="mx-auto max-w-[1240px] px-5 md:px-8 lg:px-12 py-10 lg:py-16">
      <nav aria-label="Breadcrumb" className="text-xs text-[#4B5563] flex items-center gap-2">
        <Link to="/" className="hover:text-[#15803D]">{t.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/journal" className="hover:text-[#15803D]">{t.nav.journal}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#111827] font-medium truncate">{article.title}</span>
      </nav>

      <header className="mt-6 max-w-[760px]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
          <span className="font-semibold text-[#C81E1E]">{article.article_type}</span>
          {article.author_label && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {isUr ? `نظرثانی: ${article.author_label}` : `Reviewed by ${article.author_label}`}
              </span>
            </>
          )}
          {article.reading_time_minutes && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {isUr ? `${article.reading_time_minutes} منٹ مطالعہ` : `${article.reading_time_minutes} min read`}
              </span>
            </>
          )}
        </div>
        <h1 className="mt-3 font-display text-[36px] leading-[42px] lg:text-[52px] lg:leading-[58px] font-medium text-[#111827]">
          {article.title}
        </h1>
        {article.excerpt && (
          <p className="mt-4 text-lg text-[#4B5563] leading-relaxed">{article.excerpt}</p>
        )}
      </header>

      <div className="mt-8 max-w-[960px]">
        <ClinicPhotoFrame
          mediaId={article.cover_media_id}
          label={isUr ? 'کلینک کی تصویر شامل کریں' : 'Replace with clinic photo'}
          sublabel={article.title}
          aspectClass="aspect-[16/9]"
          variant="journal"
        />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
        {/* Mobile collapsible TOC / Desktop sticky TOC */}
        {headings.length > 0 && (
          <aside className="lg:col-span-4 lg:order-2 lg:sticky lg:top-28 rounded-[20px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-5">
            <button
              type="button"
              onClick={() => setTocOpen((o) => !o)}
              className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-[#111827] lg:pointer-events-none"
            >
              <span>{isUr ? 'اس مضمون میں' : 'In This Guide'}</span>
              <ChevronDown
                className={`w-4 h-4 lg:hidden transition-transform ${tocOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <ul className={`mt-3 space-y-2 text-sm ${tocOpen ? 'block' : 'hidden lg:block'}`}>
              {headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="text-[#4B5563] hover:text-[#15803D]">
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {/* Article Column max 760px */}
        <div className="lg:col-span-8 lg:order-1 max-w-[760px] space-y-5 text-base leading-[1.75] text-[#111827]">
          {blocks.map((block, idx) => {
            if (block.startsWith('### ')) {
              const headingIdx = headings.findIndex((h) => h.text === block.replace('### ', ''));
              return (
                <h2
                  key={idx}
                  id={headingIdx >= 0 ? headings[headingIdx].id : undefined}
                  className="pt-4 font-display text-3xl font-medium text-[#111827]"
                >
                  {block.replace('### ', '')}
                </h2>
              );
            }
            if (block.startsWith('*') && block.endsWith('*')) {
              return (
                <div
                  key={idx}
                  className="rounded-[20px] border border-[#DCE5DF] bg-[#F7FAF8] p-5 text-sm text-[#4B5563]"
                >
                  {block.slice(1, -1)}
                </div>
              );
            }
            return (
              <p key={idx} className="text-[#111827]/90">
                {block}
              </p>
            );
          })}

          <div className="mt-8 rounded-[24px] border border-[#DCE5DF] border-t-4 border-t-[#C81E1E] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-display text-2xl font-medium text-[#111827]">
                {isUr ? 'ذاتی نوعیت کا سوال ہے؟' : 'Have a personal question?'}
              </div>
              <p className="mt-1 text-sm text-[#4B5563]">{t.common.educationalDisclaimer}</p>
            </div>
            <Link
              to="/book/treatment"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#15803D] px-6 text-sm font-semibold text-white hover:bg-[#14532D] whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.hero.bookCta}</span>
            </Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t-2 border-[#C81E1E]/35">
          <h2 className="font-display text-3xl font-medium text-[#111827]">
            {isUr ? 'مزید مضامین' : 'More from the Journal'}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/journal/${r.slug}`}
                className="rounded-[24px] border border-[#DCE5DF] bg-white p-6 hover:border-[#15803D] transition-colors flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-[#C81E1E]">{r.article_type}</div>
                  <div className="mt-1 font-display text-2xl font-medium text-[#111827]">{r.title}</div>
                </div>
                <ArrowRight className="w-5 h-5 text-[#15803D] shrink-0 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
