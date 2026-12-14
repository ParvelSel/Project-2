const models = require('../models');
const Acronym = models.Acronym;

//Basic app rendering
const makerPage = async (req, res) => {
  return res.render('app');
};

//Function to create a new acronym entry.
//Lots of data stored for each.
const makeEntry = async (req, res) => {
    if(!req.body.blacklist && (!req.body.acronym || !req.body.expandedForm)){
        return res.status(400).json({ error: 'Acronym and expanded form are required for non-blacklisted entries!' });
    }

    //Prepping base entry data
    const baseEntryData = {
        acronym: req.body.acronym,
        expandedForm: req.body.expandedForm,
        definition: req.body.definition,
        tags: req.body.tags,
        blacklist: req.body.blacklist,
        owner: req.session.account._id,
        ownerDisplayName: req.session.account.displayName,
        published: req.body.published,
    };

    //Attempting to save the new entry to the mongoDB
    try{
        const newEntry = new Acronym(baseEntryData);
        await newEntry.save();
        return res.status(201).json({ 
          acronym: newEntry.acronym, 
          expandedForm: newEntry.expandedForm,
          definition: newEntry.definition, 
          tags: newEntry.tags, 
          blacklist: newEntry.blacklist,
          owner: newEntry.owner,
          ownerDisplayName: newEntry.ownerDisplayName,
          published: newEntry.published
        });
    } catch (err) {
        console.log(err);
        if(err.code === 11000){
            return res.status(400).json({ error: 'Acronym already exists!' });
        }
        return res.status(400).json({ error: 'An error occurred making Acronym!' });
    }
};


//Function to get entries again on instance reload.
const getEntries = async (req, res) => {
  try{
    const query = [{owner: req.session.account._id}];
    if(req.session.account.communityMode){
      query.push({published: true});
    }
    const docs = await Acronym.find({$or: query}).select('acronym expandedForm definition tags blacklist ownerDisplayName score published').lean().exec();
    
    return res.json({ entries: docs });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error retrieving Acronyms!' });
  }
};

//Upvotes and downvotes for entries to judge credibility
const updateRating = async (req, res) => {
  try {
    const { entryId, isHelpful } = req.body;
    const entry = await Acronym.findById(entryId);
    if (!entry) {
      return res.status(404).json({ error: 'Entry not found!' });
    }

    entry.score = entry.score || 0;
    entry.score += isHelpful ? 1 : -1;
    await entry.save();

    return res.json({ score: entry.score });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error updating rating!' });
  }
};

//Publishing entries for people with a community membership
const publishEntry = async (req, res) => {
  try {
    const { entryId } = req.body;
    console.log(`Publishing entry with ID: ${entryId}`);
    const entry = await Acronym.findById(entryId);
    if (!entry) {
      return res.status(404).json({ error: 'Entry not found!' });
    }

    entry.published = true;
    await entry.save();

    return res.status(200).json({ message: 'Entry published successfully!' });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error publishing entry!' });
  }
};

module.exports = {
  makerPage,
  makeEntry,
  getEntries,
  updateRating,
  publishEntry,
};