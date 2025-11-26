// Event Scheduler & Conflict Detector
let events = [];
let workingHours = { start: "08:00", end: "18:00" };

function timeToMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function minutesToTime(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function getEventType(desc) {
  desc = desc.toLowerCase();
  if (desc.includes("meeting")) return "meeting";
  if (desc.includes("break")) return "break";
  if (desc.includes("presentation")) return "presentation";
  return "";
}

function addEvent(desc, start, end) {
  events.push({ desc, start, end });
  renderSchedule();
}

function detectConflicts() {
  let conflicts = [];
  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      if (
        timeToMinutes(events[i].end) > timeToMinutes(events[j].start) &&
        timeToMinutes(events[i].start) < timeToMinutes(events[j].end)
      ) {
        conflicts.push([events[i], events[j]]);
      }
    }
  }
  return conflicts;
}

function suggestResolutions(conflicts) {
  let suggestions = [];
  for (let pair of conflicts) {
    let e1 = pair[0],
      e2 = pair[1];
    // Try to move e2 after the last event
    let endOfDay = timeToMinutes(workingHours.end);
    let duration = timeToMinutes(e2.end) - timeToMinutes(e2.start);
    let possibleStart = timeToMinutes(e1.end);
    // Find next available slot
    let slots = [];
    let sorted = [...events].sort(
      (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
    );
    let prevEnd = timeToMinutes(workingHours.start);
    for (let ev of sorted) {
      if (timeToMinutes(ev.start) - prevEnd >= duration) {
        slots.push({ start: prevEnd, end: timeToMinutes(ev.start) });
      }
      prevEnd = Math.max(prevEnd, timeToMinutes(ev.end));
    }
    if (endOfDay - prevEnd >= duration) {
      slots.push({ start: prevEnd, end: endOfDay });
    }
    // Suggest first available slot
    if (slots.length > 0) {
      let slot = slots[0];
      suggestions.push({
        event: e2.desc,
        start: minutesToTime(slot.start),
        end: minutesToTime(slot.start + duration),
      });
    }
  }
  return suggestions;
}

function renderSchedule() {
  events.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  const eventList = document.getElementById("eventList");
  eventList.innerHTML = "";

  if (events.length === 0) {
    eventList.innerHTML = `
      <div class="empty-state">
        <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
        </svg>
        <p class="text-lg font-medium">No events scheduled</p>
        <p class="text-sm text-gray-500 mt-2">Add your first event to get started</p>
      </div>
    `;
    return;
  }

  events.forEach((ev, idx) => {
    const li = document.createElement("li");
    li.draggable = true;
    li.className = "event-item";
    li.setAttribute("role", "listitem");
    li.setAttribute("aria-describedby", `event-${idx}-desc`);
    li.setAttribute("tabindex", "0");

    const type = getEventType(ev.desc);
    if (type) li.classList.add(type);

    li.classList.add(
      "flex",
      "justify-between",
      "items-center",
      "bg-white",
      "rounded-xl",
      "shadow-md",
      "p-4",
      "hover:shadow-xl",
      "transition-all",
      "duration-300",
      "border-l-6"
    );

    let icon = "";
    let iconColor = "";
    if (type === "meeting") {
      icon = "📅";
      iconColor = "text-blue-500";
    } else if (type === "break") {
      icon = "☕";
      iconColor = "text-green-500";
    } else if (type === "presentation") {
      icon = "🎤";
      iconColor = "text-yellow-500";
    } else {
      icon = "📋";
      iconColor = "text-gray-500";
    }

    const duration = timeToMinutes(ev.end) - timeToMinutes(ev.start);
    const durationText = `${Math.floor(duration / 60)}h ${duration % 60}m`;

    li.innerHTML = `
      <div class="flex items-center space-x-4 flex-1">
        <span class="text-2xl" role="img" aria-label="${
          type || "event"
        }">${icon}</span>
        <div class="flex-1">
          <div class="font-semibold text-lg text-gray-800" id="event-${idx}-desc">${
      ev.desc
    }</div>
          <div class="flex items-center space-x-4 text-sm text-gray-500 mt-1">
            <span class="flex items-center space-x-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span>${ev.start} - ${ev.end}</span>
            </span>
            <span class="flex items-center space-x-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              <span>${durationText}</span>
            </span>
          </div>
        </div>
      </div>
      <div class="event-actions flex gap-2">
        <button 
          title="Edit Event" 
          onclick="editEvent(${idx})" 
          class="text-blue-500 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200" 
          aria-label="Edit ${ev.desc}"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
          </svg>
        </button>
        <button 
          title="Delete Event" 
          onclick="deleteEvent(${idx})" 
          class="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-all duration-200" 
          aria-label="Delete ${ev.desc}"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
    `;

    // Enhanced drag and drop
    li.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", idx);
      li.classList.add("dragging");
      li.style.opacity = "0.7";
    });

    li.addEventListener("dragend", (e) => {
      li.classList.remove("dragging");
      li.style.opacity = "1";
    });

    // Keyboard navigation
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        editEvent(idx);
      } else if (e.key === "Delete") {
        e.preventDefault();
        deleteEvent(idx);
      }
    });

    // Add animation delay for staggered entrance
    li.style.animationDelay = `${idx * 0.1}s`;
    li.style.animation = "slideIn 0.3s ease forwards";

    eventList.appendChild(li);
  });

  renderConflicts();
}

function renderConflicts() {
  const conflictList = document.getElementById("conflictList");
  const noConflicts = document.getElementById("no-conflicts");
  conflictList.innerHTML = "";

  const conflicts = detectConflicts();

  if (conflicts.length === 0) {
    conflictList.style.display = "none";
    noConflicts.style.display = "block";
    noConflicts.classList.remove("hidden");
  } else {
    conflictList.style.display = "block";
    noConflicts.style.display = "none";
    noConflicts.classList.add("hidden");

    conflicts.forEach((pair, index) => {
      const li = document.createElement("li");
      li.className =
        "conflict bg-red-50 border-l-4 border-red-400 p-3 rounded-lg flex items-center justify-between";
      li.style.animationDelay = `${index * 0.1}s`;

      li.innerHTML = `
        <div class="flex items-center space-x-3">
          <svg class="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.98-.833-2.75 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
          <div>
            <div class="font-medium text-red-800">${pair[0].desc}</div>
            <div class="text-sm text-red-600">conflicts with</div>
            <div class="font-medium text-red-800">${pair[1].desc}</div>
          </div>
        </div>
        <div class="text-xs text-red-500">
          ${pair[0].start}-${pair[0].end} ⚡ ${pair[1].start}-${pair[1].end}
        </div>
      `;

      conflictList.appendChild(li);
    });
  }

  renderSuggestions(conflicts);
}

function renderSuggestions(conflicts) {
  const suggestionList = document.getElementById("suggestionList");
  const noSuggestions = document.getElementById("no-suggestions");
  suggestionList.innerHTML = "";

  const suggestions = suggestResolutions(conflicts);

  if (suggestions.length === 0) {
    suggestionList.style.display = "none";
    noSuggestions.style.display = "block";
    noSuggestions.classList.remove("hidden");
  } else {
    suggestionList.style.display = "block";
    noSuggestions.style.display = "none";
    noSuggestions.classList.add("hidden");

    suggestions.forEach((s, index) => {
      const li = document.createElement("li");
      li.className =
        "suggestion bg-green-50 border-l-4 border-green-400 p-3 rounded-lg hover:bg-green-100 transition-all duration-200 cursor-pointer";
      li.style.animationDelay = `${index * 0.1}s`;

      li.innerHTML = `
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <svg class="w-5 h-5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
            <div>
              <div class="font-medium text-green-800">Reschedule "${s.event}"</div>
              <div class="text-sm text-green-600">to ${s.start} - ${s.end}</div>
            </div>
          </div>
          <button 
            onclick="applySuggestion('${s.event}', '${s.start}', '${s.end}')"
            class="px-3 py-1 bg-green-500 text-white text-sm rounded-md hover:bg-green-600 transition-colors duration-200"
            title="Apply this suggestion"
          >
            Apply
          </button>
        </div>
      `;

      // Click to apply suggestion
      li.addEventListener("click", (e) => {
        if (e.target.tagName !== "BUTTON") {
          applySuggestion(s.event, s.start, s.end);
        }
      });

      suggestionList.appendChild(li);
    });
  }
}

function deleteEvent(idx) {
  const eventName = events[idx].desc;
  if (confirm(`Are you sure you want to delete "${eventName}"?`)) {
    events.splice(idx, 1);
    renderSchedule();
    showNotification(`"${eventName}" deleted successfully!`, "success");
  }
}

// Enhanced event management functions
function editEvent(idx) {
  const event = events[idx];
  const newDesc = prompt("Edit event description:", event.desc);
  const newStart = prompt("Edit start time (HH:MM):", event.start);
  const newEnd = prompt("Edit end time (HH:MM):", event.end);

  if (newDesc !== null && newStart !== null && newEnd !== null) {
    if (
      !newDesc ||
      !newStart ||
      !newEnd ||
      timeToMinutes(newEnd) <= timeToMinutes(newStart)
    ) {
      showNotification("Please enter valid event details.", "error");
      return;
    }

    events[idx] = { desc: newDesc.trim(), start: newStart, end: newEnd };
    renderSchedule();
    showNotification("Event updated successfully!", "success");
  }
}

function applySuggestion(eventName, newStart, newEnd) {
  const eventIndex = events.findIndex((event) => event.desc === eventName);
  if (eventIndex !== -1) {
    events[eventIndex].start = newStart;
    events[eventIndex].end = newEnd;
    renderSchedule();
    showNotification(`"${eventName}" rescheduled successfully!`, "success");
  }
}

function showNotification(message, type = "info") {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll(".notification");
  existingNotifications.forEach((n) => n.remove());

  const notification = document.createElement("div");
  notification.className = `notification fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-all duration-300 transform translate-x-full`;

  const colors = {
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    info: "bg-blue-500 text-white",
    warning: "bg-yellow-500 text-white",
  };

  notification.className += ` ${colors[type] || colors.info}`;
  notification.innerHTML = `
    <div class="flex items-center space-x-2">
      ${
        type === "success"
          ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>'
          : type === "error"
          ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>'
          : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
      }
      <span>${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" class="ml-2 hover:opacity-70">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    </div>
  `;

  document.body.appendChild(notification);

  // Slide in
  setTimeout(() => {
    notification.classList.remove("translate-x-full");
  }, 100);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.classList.add("translate-x-full");
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Enhanced event handlers
document.getElementById("addEvent").onclick = () => {
  const desc = document.getElementById("eventDesc").value.trim();
  const start = document.getElementById("eventStart").value;
  const end = document.getElementById("eventEnd").value;

  // Comprehensive validation
  if (!desc) {
    showNotification("Please enter an event description.", "error");
    document.getElementById("eventDesc").focus();
    return;
  }

  if (!start) {
    showNotification("Please select a start time.", "error");
    document.getElementById("eventStart").focus();
    return;
  }

  if (!end) {
    showNotification("Please select an end time.", "error");
    document.getElementById("eventEnd").focus();
    return;
  }

  if (timeToMinutes(end) <= timeToMinutes(start)) {
    showNotification("End time must be after start time.", "error");
    document.getElementById("eventEnd").focus();
    return;
  }

  // Check if event is within working hours
  const workStart = timeToMinutes(workingHours.start);
  const workEnd = timeToMinutes(workingHours.end);
  const eventStart = timeToMinutes(start);
  const eventEnd = timeToMinutes(end);

  if (eventStart < workStart || eventEnd > workEnd) {
    const confirmResult = confirm(
      `This event is outside working hours (${workingHours.start} - ${workingHours.end}). Add anyway?`
    );
    if (!confirmResult) return;
  }

  // Add loading state
  const addButton = document.getElementById("addEvent");
  const originalText = addButton.innerHTML;
  addButton.innerHTML = `
    <svg class="animate-spin w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" stroke-width="2" stroke="currentColor" stroke-dasharray="31.416" stroke-dashoffset="31.416"></circle>
    </svg>
    Adding...
  `;
  addButton.disabled = true;

  // Simulate async operation (in real app, this might be an API call)
  setTimeout(() => {
    addEvent(desc, start, end);

    // Clear form
    document.getElementById("eventDesc").value = "";
    document.getElementById("eventStart").value = "";
    document.getElementById("eventEnd").value = "";

    // Reset button
    addButton.innerHTML = originalText;
    addButton.disabled = false;

    // Focus back to description for quick entry
    document.getElementById("eventDesc").focus();

    showNotification(`"${desc}" added successfully!`, "success");
  }, 300);
};

// Enhanced working hours setter
document.getElementById("setHours").onclick = () => {
  const start = document.getElementById("workStart").value;
  const end = document.getElementById("workEnd").value;

  if (!start || !end) {
    showNotification("Please select both start and end times.", "error");
    return;
  }

  if (timeToMinutes(end) <= timeToMinutes(start)) {
    showNotification("End time must be after start time.", "error");
    return;
  }

  const totalHours = (timeToMinutes(end) - timeToMinutes(start)) / 60;
  if (totalHours > 16) {
    const confirmResult = confirm(
      `Working ${totalHours.toFixed(1)} hours is quite long. Continue anyway?`
    );
    if (!confirmResult) return;
  }

  workingHours = { start, end };
  renderSchedule();
  showNotification(`Working hours updated to ${start} - ${end}`, "success");
};

// Enhanced drag and drop functionality
const eventList = document.getElementById("eventList");

eventList.addEventListener("dragover", (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";

  // Add visual feedback
  const dragging = document.querySelector(".dragging");
  const afterElement = getDragAfterElement(eventList, e.clientY);

  if (afterElement == null) {
    eventList.appendChild(dragging);
  } else {
    eventList.insertBefore(dragging, afterElement);
  }
});

eventList.addEventListener("drop", (e) => {
  e.preventDefault();
  const fromIdx = parseInt(e.dataTransfer.getData("text/plain"));
  const draggedElement = document.querySelector(".dragging");
  const afterElement = getDragAfterElement(eventList, e.clientY);

  let toIdx;
  if (afterElement == null) {
    toIdx = events.length - 1;
  } else {
    toIdx = Array.from(eventList.children).indexOf(afterElement);
    if (toIdx > fromIdx) toIdx--; // Adjust for the removed element
  }

  if (fromIdx !== toIdx && fromIdx >= 0 && toIdx >= 0) {
    const moved = events.splice(fromIdx, 1)[0];
    events.splice(toIdx, 0, moved);
    renderSchedule();
    showNotification("Event reordered successfully!", "success");
  }
});

// Helper function for drag and drop
function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".event-item:not(.dragging)"),
  ];

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Ctrl/Cmd + Enter to add event quickly
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    document.getElementById("addEvent").click();
  }

  // Escape to clear form
  if (e.key === "Escape") {
    document.getElementById("eventDesc").value = "";
    document.getElementById("eventStart").value = "";
    document.getElementById("eventEnd").value = "";
    document.getElementById("eventDesc").focus();
  }
});

// Floating Action Button functionality
document.getElementById("fabAddEvent").addEventListener("click", () => {
  document.getElementById("eventDesc").focus();
  document
    .getElementById("eventDesc")
    .scrollIntoView({ behavior: "smooth", block: "center" });
});

// Initialize with demo events and better UX
function initializeApp() {
  // Add demo events
  addEvent("Team Meeting", "09:00", "10:30");
  addEvent("Coffee Break", "10:00", "11:30");
  addEvent("Lunch Break", "12:00", "13:00");
  addEvent("Project Presentation", "10:30", "12:00");

  // Focus on description field for immediate use
  document.getElementById("eventDesc").focus();

  // Add helpful tooltips
  addTooltips();
}

function addTooltips() {
  const tooltips = [
    {
      element: "#eventDesc",
      text: 'Enter event description (e.g., "Team Meeting", "Lunch Break")',
    },
    { element: "#eventStart", text: "Select start time" },
    { element: "#eventEnd", text: "Select end time" },
    { element: "#workStart", text: "When does your work day start?" },
    { element: "#workEnd", text: "When does your work day end?" },
  ];

  tooltips.forEach(({ element, text }) => {
    const el = document.querySelector(element);
    if (el) {
      el.setAttribute("title", text);
      el.setAttribute("placeholder", el.getAttribute("placeholder") || text);
    }
  });
}

// Initialize the app when DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
