/** Template viewer: shows one demo from the gallery in a frame, with its code ready to copy. */
(function () {
  const params = new URLSearchParams(location.search);
  const link = "templates/" + params.get("t") + ".html";
  const template = templateCollection.find((t) => t.link === link);
  const $ = (id) => document.getElementById(id);

  if (!template) {
    $("title").textContent = "Template not found";
    $("description").textContent = "It may have been renamed. The gallery lists every template.";
    $("copyBtn").hidden = $("openLink").hidden = $("frame").hidden = true;
    return;
  }

  document.title = template.title + " | AnimateItNow";
  $("title").textContent = template.title;
  $("description").textContent = template.description;
  $("openLink").href = "../" + template.link;
  $("frame").title = template.title + " preview";
  $("frame").src = "../" + template.link;

  $("copyBtn").addEventListener("click", async () => {
    try {
      const response = await fetch("../" + template.link);
      if (!response.ok) throw new Error(response.status);
      const html = await response.text();
      // The marked block only makes the demo match this site.
      await navigator.clipboard.writeText(html.replace(/[ \t]*<!-- site theme -->[\s\S]*?<!-- \/site theme -->\r?\n?/, ""));
      $("status").textContent = "Code copied.";
    } catch (e) {
      $("status").textContent = "The code could not be copied. Open the template on its own and view its source.";
    }
  });
})();
