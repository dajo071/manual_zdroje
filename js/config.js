/* Voliteľná konfigurácia. Predvolene je všetko prázdne: manuál nikam nič neodosiela.
   feedbackEndpoint – adresa (HTTPS), na ktorú sa pošle spätná väzba ako JSON metódou POST
                      (napr. vlastný formulárový servis školy). Ak je prázdna, spätná väzba zostane len v prehliadači.
   feedbackMailto   – e-mailová adresa, na ktorú sa dá spätná väzba odoslať cez e-mailového klienta študenta. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.config = { feedbackEndpoint: "", feedbackMailto: "" };
})();
