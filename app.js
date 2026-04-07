var activityHistory = [];
var fetchTimer = undefined;

const fetchBtn = document.getElementById('fetchBtn');

const timerBtnOn = document.getElementById('timerBtnOn');
const timerBtnOff = document.getElementById('timerBtnOff');

const activitiesContainer = document.getElementById('activitiesContainer');
const historyItems = document.getElementById('historyItems');
 
fetchBtn.addEventListener('click', fetchActivities);

timerBtnOn.addEventListener('click', timerOn);
timerBtnOff.addEventListener('click', timerOff);

async function timerOn() {
    if(fetchTimer === undefined) {
        fetchTimer = setInterval(fetchActivities, 1000);
    }
}
async function timerOff() {
    if(fetchTimer !== undefined) {
        clearInterval(fetchTimer);
        fetchTimer = undefined;
    }
}
 
async function fetchActivities() {
    renderjson.set_show_to_level(3);

    const headers = new Headers();
    headers.append("Authorization", "Basic cm9vdDo=");

    try {
        const response = await fetch('http://localhost:8529/_arango/experimental/_admin/activities',
                                     { method: "GET",
                                       headers: headers});
 
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const activities = await response.json();
        activityHistory.push([Date.now(), activities["activities"]]);
        displayHistory();
    } catch (error) {
        activitiesContainer.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

function displayHistory() {
    historyItems.innerHTML = '';
    activityHistory.forEach((e, idx) => {
        const d = new Date(e[0]);
        const opt = document.createElement('option');
        opt.append(`${d.toISOString()}  ${e[1].length} roots`);
        opt.value = idx;
        historyItems.appendChild(opt);
    });
}
 
function displayActivities(activities) {
    activitiesContainer.innerHTML = '';

    aaa = activities.map((a) => { return [a.id, {...a, children: []}]; });
    activitiesById = new Map(aaa);

    activitiesById.forEach((a) => {
        if(a.parent !== undefined) {
            if(!activitiesById.has(a.parent)) {
                // TODO: likely better throw
                activitiesById.set(a.parent, { id: a.parent, origin: "foo", children: [] });
            }
            activitiesById.get(a.parent).children.push(a);
        }
    });

    activitiesById.forEach(activity => {
      if(activity.parent === undefined) {
        const activityDiv = document.createElement('div');
        activityDiv.className = 'activity';
        activityDiv.append(renderjson(activity));
        activitiesContainer.appendChild(activityDiv);
      }
    });
}

function historyItemSelected() {
    const d = document.getElementById("historyItems").value;
    displayActivities(activityHistory[d][1]);

}
