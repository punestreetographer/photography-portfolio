const STORAGE_KEY = "photography_portfolio_photos";
const CLOUD_NAME = "YOUR_CLOUD_NAME";
const UPLOAD_PRESET = "YOUR_PRESET_NAME";

const defaultPhotos = [
  {
    id: crypto.randomUUID ? crypto.randomUUID() : "default-1",
    title: "Golden Hour Wedding",
    url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    category: "Weddings"
  },
  {
    id: crypto.randomUUID ? crypto.randomUUID() : "default-2",
    title: "Coastal Travel Portrait",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
    category: "Travel"
  },
  {
    id: crypto.randomUUID ? crypto.randomUUID() : "default-3",
    title: "Moody Editorial",
    url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80",
    category: "Editorial"
  },
  {
    id: crypto.randomUUID ? crypto.randomUUID() : "default-4",
    title: "Mountain Sunrise",
    url: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=80",
    category: "Nature"
  },
  {
    id: crypto.randomUUID ? crypto.randomUUID() : "default-5",
    title: "Film Reel Study",
    url: "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=900&q=80",
    category: "Film"
  }
];

let currentFilter = "All";
let photos = [];

function getPhotos() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored) && stored.length) {
      return stored;
    }
  } catch (error) {
    console.warn("Could not read saved photos", error);
  }

  savePhotos(defaultPhotos);
  return defaultPhotos;
}

function savePhotos(nextPhotos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPhotos));
}

function addPhoto(photo) {
  const nextPhotos = [photo, ...photos];
  photos = nextPhotos;
  savePhotos(photos);
  renderGallery();
  renderAdminPhotos();
}

function deletePhoto(id) {
  const nextPhotos = photos.filter((photo) => photo.id !== id);
  photos = nextPhotos;
  savePhotos(photos);
  renderGallery();
  renderAdminPhotos();
}

function renderCategoryFilters() {
  const container = document.getElementById("categoryFilters");
  if (!container) return;

  const categories = ["All", ...new Set(photos.map((photo) => photo.category))];
  container.innerHTML = categories
    .map(
      (category) => `
        <button class="filter-chip ${currentFilter === category ? "active" : ""}" data-category="${category}">
          ${category}
        </button>
      `
    )
    .join("");

  container.querySelectorAll(".filter-chip").forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.category;
      renderCategoryFilters();
      renderGallery();
    });
  });
}

function renderGallery() {
  const imageGrid = document.getElementById("imageGrid");
  const emptyState = document.getElementById("emptyState");

  if (!imageGrid) return;

  const filteredPhotos = photos.filter((photo) => currentFilter === "All" || photo.category === currentFilter);

  if (!filteredPhotos.length) {
    imageGrid.innerHTML = "";
    emptyState?.classList.add("show");
    return;
  }

  emptyState?.classList.remove("show");
  imageGrid.innerHTML = filteredPhotos
    .map(
      (photo) => `
        <article class="photo-card">
          <img src="${photo.url}" alt="${photo.title}" loading="lazy" />
          <div class="photo-card-overlay">
            <p>${photo.category}</p>
            <h3>${photo.title}</h3>
            <button class="view-btn" data-id="${photo.id}">View</button>
          </div>
        </article>
      `
    )
    .join("");

  imageGrid.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const photo = photos.find((item) => item.id === button.dataset.id);
      if (!photo) return;
      openLightbox(photo);
    });
  });
}

function renderAdminPhotos() {
  const adminPhotoList = document.getElementById("adminPhotoList");
  if (!adminPhotoList) return;

  adminPhotoList.innerHTML = photos
    .map(
      (photo) => `
        <div class="admin-photo-item">
          <img src="${photo.url}" alt="${photo.title}" />
          <div class="meta">
            <strong>${photo.title}</strong>
            <p>${photo.category}</p>
          </div>
          <button class="delete-btn" data-id="${photo.id}">Delete</button>
        </div>
      `
    )
    .join("");

  adminPhotoList.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => deletePhoto(button.dataset.id));
  });
}

function openLightbox(photo) {
  const lightbox = document.getElementById("lightbox");
  const image = document.getElementById("lightboxImage");
  const meta = document.getElementById("lightboxMeta");

  if (!lightbox || !image || !meta) return;

  image.src = photo.url;
  image.alt = photo.title;
  meta.textContent = `${photo.title} • ${photo.category}`;
  lightbox.classList.add("show");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;
  lightbox.classList.remove("show");
  lightbox.setAttribute("aria-hidden", "true");
}

function initAdmin() {
  const photoForm = document.getElementById("photoForm");
  const uploadButton = document.getElementById("upload_widget");

  photoForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("photoTitle")?.value.trim();
    const url = document.getElementById("photoUrl")?.value.trim();
    const category = document.getElementById("photoCategory")?.value || "Editorial";

    if (!title || !url) {
      alert("Please add a title and a valid image URL.");
      return;
    }

    addPhoto({
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      title,
      url,
      category
    });

    photoForm.reset();
  });

  if (uploadButton) {
    if (typeof cloudinary !== "undefined" && CLOUD_NAME !== "YOUR_CLOUD_NAME") {
      const widget = cloudinary.createUploadWidget(
        {
          cloudName: CLOUD_NAME,
          uploadPreset: UPLOAD_PRESET,
          sources: ["local", "camera", "url"],
          multiple: false,
          folder: "portfolio_photos"
        },
        (error, result) => {
          if (!error && result?.event === "success") {
            addPhoto({
              id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
              title: result.info.original_filename || "Uploaded photo",
              url: result.info.secure_url,
              category: "Editorial"
            });
          }
        }
      );

      uploadButton.addEventListener("click", () => widget.open());
    } else {
      uploadButton.addEventListener("click", () => {
        alert("Cloudinary is not configured yet. Use the form above to add a photo URL instead.");
      });
    }
  }
}

function initPortfolio() {
  photos = getPhotos();
  renderCategoryFilters();
  renderGallery();
  renderAdminPhotos();
  initAdmin();

  document.getElementById("closeLightbox")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox")?.addEventListener("click", (event) => {
    if (event.target.id === "lightbox") closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

document.addEventListener("DOMContentLoaded", initPortfolio);