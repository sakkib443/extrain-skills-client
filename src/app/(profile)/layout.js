// Apart from (mainLayout) on purpose: its loading.jsx sends the page before the mentor is known, and then Google gets
// "200 OK" for a moved or missing page instead of a real redirect or 404. The look is the same.
export { default } from "../(mainLayout)/layout";
