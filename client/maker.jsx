const helper = require('./helper.js');
const React = require('react');
const {useState, useEffect} = React;
const {createRoot} = require('react-dom/client');

//Handles acronym entry form posting
const handleEntry = (e, onEntryAdded) => {
    e.preventDefault();
    helper.hideError();

    const acronym = e.target.querySelector('#acronym').value;
    const expandedForm = e.target.querySelector('#expandedForm').value;
    const definition = e.target.querySelector('#definition').value;
    const tags = e.target.querySelector('#tags').value;
    const blacklist = e.target.querySelector('#blacklist').checked;

    if(!blacklist){
        if(!acronym || !expandedForm) {
            helper.handleError('Acronym and expanded form are required for non-blacklisted entries!');
            return false;
        }
    }
    if(blacklist && !acronym) {
        helper.handleError('Acronym is required for blacklisted entries!');
        return false;
    }

    helper.sendPost(e.target.action, {acronym, expandedForm, definition, tags, blacklist}, onEntryAdded);
    return false;
};

//Handles publishing an acronym entry
const publishEntry = (e, onEntryPublished, entryId) => {
    e.preventDefault();
    helper.hideError();

    helper.sendPost(e.target.action, {entryId}, onEntryPublished);
    return false;
}

//Handles rating an acronym entry
const rateEntry = (e, onEntryRated, entryId, isHelpful) => {
    e.preventDefault();
    helper.hideError();

    helper.sendPost(e.target.action, {entryId, isHelpful}, onEntryRated);
    return false;
};

const communityModeToggle = (e, onCommunityToggle, entryId) => {
    e.preventDefault();
    helper.hideError();

    helper.sendPost(e.target.action, {}, onCommunityToggle);
    return false;
}


//Never ended up getting this fully implemented, so it's 
//commented out below for posterity's sake. :(

//Handles filtering acronym entries
// const filterBy = (e, onFilterUsed) => {
//     e.preventDefault();
//     helper.hideError();

//     const filterValue = e.target.querySelector('#filterValue').value;
//     const filterType = e.target.querySelector('#filterType').value;

//     if(filterValue) {
//         currFilters[filterType] = filterValue;
//     }else{
//         delete currFilters[filterType];
//     }
//     onFilterUsed();
//     return false;
// };
// 

// const FilterForm = (props) => {
//     return (
//         <form id="filterForm"
//             onSubmit={(e) => filterBy(e, props.triggerReload)}
//             name="filterForm"
//             action="/filter"
//             method="POST"
//             className="filterForm"
//         >
//             <label htmlFor="filterType">Filter Type: </label>
//             <select id="filterType" name="filterType">
//                 <option value="acronym">Acronym</option>
//                 <option value="expandedForm">Expanded Form</option>
//                 <option value="definition">Definition</option>
//                 <option value="tags">Tags</option>
//                 <option value="ownerDisplayName">Creator</option>
//             </select>
//             <label htmlFor="filterValue">Filter Value: </label>
//             <input id="filterValue" type="text" name="filterValue" placeholder="Filter Value"/>
//             <input className="filterSubmit" type="submit" value="Apply Filter"/>
//         </form>
//     );
// };

//React component for acronym entry form
const EntryForm = (props) => {
    return (
        <div className="acroFormContainer">
        <form id="acroForm"
            onSubmit={(e) => handleEntry(e, props.triggerReload)}
            name="acroForm"
            action="/maker"
            method="POST"
            className="acroForm"
        >
            <label htmlFor="acronym">Acronym: </label>
            <input id="acronym" type="text" name="acronym" placeholder="Acronym"/>
            <label htmlFor="expandedForm">Expanded Form: </label>
            <input id="expandedForm" type="text" name="expandedForm" placeholder="Expanded Form"/>
            <label htmlFor="definition">Definition: </label>
            <input id="definition" type="text" name="definition" placeholder="Definition"/>
            <label htmlFor="tags">Tags: </label>
            <input id="tags" type="text" name="tags" placeholder="Tags"/>
            <label htmlFor="blacklist">Blacklist? </label>
            <input id="blacklist" type="checkbox" name="blacklist"/>
            <input className="makeAcroSubmit" type="submit" value="Create Acronym"/>
        </form>
        <form id="acroForm"
            onSubmit={(e) => communityModeToggle(e, props.triggerReload)}
            name="acroForm"
            action="/toggleCommunityMode"
            method="POST"
            className="acroForm"
        >
            <input className="makeAcroSubmit" type="submit" value="$$Toggle Community Mode$$(Paid)"/>
        </form>
        </div>
    );
};




//React component for displaying a list of acronym entries
//Includes additional inner components for rating entries 
//and publishing them to be viewed by users with a community 
//membership
const EntryList = (props) => {
    const [entries, setEntries] = useState(props.entries);

    //Reloading entries from the server whenever the reloadEntries prop changes
    useEffect(() => {
        const loadEntriesFromServer = async () => {
            const response = await fetch('/getEntries');
            const data = await response.json();
            setEntries(data.entries);
        };
        loadEntriesFromServer();
    }, [props.reloadEntries]);

    if(entries.length === 0) {
        return(
            <div className="entryList">
                <h3 className="emptyEntry">No Entries Yet!</h3>
            </div>
        );
    }


    //Core Entry Listings. Sorted by most recent first.
    const entryNodes = entries.reverse().map((entry) => {
        return (
            <div key={entry._id} className="entry">
                {console.log(entry.published)}
                <h3 className="entryAcronym">Acronym: {entry.acronym}</h3>
                <h3 className="entryExpandedForm">Expanded Form: {entry.expandedForm}</h3>
                <h3 className="entryDefinition">Definition?: {entry.definition? entry.definition : 'No Definition Provided'}</h3>
                <h3 className="entryTags">Tags: {entry.tags? entry.tags : 'None'}</h3>
                <h3 className="entryBlacklist">{entry.blacklist? 'Blacklisted':'Whitelisted'}</h3>
                <h3 className="entryOwnerDisplayName">Creator: {entry.ownerDisplayName}</h3>
                <h3 className="entryScore">Score: {entry.score}</h3>
                <h3 className="entryPublished">Published: {entry.published? 'Yes' : 'No'}</h3>
                

                {/* Supplementary React components for rating and publishing entries */}
                <div className="mainFormBody">
                    <form class="acroForm"
                    onSubmit={(e) => rateEntry(e, props.triggerReload, entry._id, true)}
                    name="acroForm"
                    action="/rateEntry"
                    method="POST"
                    className="acroForm"
                    >
                    <label htmlFor="rate">Was this entry helpful?</label>
                    <input id="rate" className="makeAcroSubmit" type="submit" value="Yes"/>
                    </form>
                    
                    <form class="acroForm"
                    onSubmit={(e) => rateEntry(e, props.triggerReload, entry._id, false)}
                    name="acroForm"
                    action="/rateEntry"
                    method="POST"
                    className="acroForm"
                    >
                    <input className="makeAcroSubmit" type="submit" value="No"/>
                    </form>

                    
                    <form class="acroForm"
                    onSubmit={(e) => publishEntry(e, props.triggerReload, entry._id)}
                    name="acroForm"
                    action="/publishEntry"
                    method="POST"
                    className="acroForm"
                    >
                    <input className="makeAcroSubmit" type="submit" value="Publish Entry"/>
                    </form>
                </div>
            </div>
        );
    });

    return (
        <div className="entryList">
            {entryNodes}
        </div>
    );
};


//All core sections placement
const App = () => {
    const [reloadEntries, setReloadEntries] = useState(false);

    return (
        <div>
            <div id="makeEntry">
                <EntryForm triggerReload={() => setReloadEntries(!reloadEntries)}/>
            </div>
            {/* <div id="filter">
                <FilterForm triggerReload={() => setReloadEntries(!reloadEntries)}/>
            </div> */}
            <div id="entries">
                <EntryList entries={[]} reloadEntries={reloadEntries} triggerReload={() => setReloadEntries(!reloadEntries)}/>
            </div>
        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render(<App />);
};

window.onload = init;