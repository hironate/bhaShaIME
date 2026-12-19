import { BhashaIMEInjector } from './field';

if (typeof window !== 'undefined') {
  const runtime = (window as {chrome?: {runtime?: {id?: string}}}).chrome?.runtime;
  (window as Window & {bhashaIME?: BhashaIMEInjector}).bhashaIME =
    new BhashaIMEInjector(document, runtime?.id ? 'english' : 'gujarati');
}
