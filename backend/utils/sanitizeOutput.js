
const sanitizeOutput = (user) => {
    if (!user) {
        return null;
    }

    const userObject = user.toObject
        ? user.toObject()
        : { ...user };

    delete userObject.password;
    delete userObject.__v;

    return userObject;
};

export default sanitizeOutput;
