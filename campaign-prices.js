// Open the selected plan when arriving from the product comparison.
if (new URLSearchParams(location.search).get('plan') === 'license') {
  document.querySelector('[data-license-plan="license"]')?.click();
}
